"""Prueba los blueprints reales de Flask con una base aislada en memoria.
Uso: python tests/backend_roles.py --backend ../autoDocs-main
No se conecta a MongoDB ni al servicio publicado.
"""
import argparse
import importlib.util
import pathlib
import sys
import types
import unittest
from copy import deepcopy
from flask import Flask
from flask_jwt_extended import JWTManager, create_access_token
from werkzeug.security import generate_password_hash

parser = argparse.ArgumentParser()
parser.add_argument('--backend', required=True)
args = parser.parse_args()

class Collection:
    def __init__(self, items=()): self.items = deepcopy(list(items))
    def find_one(self, query, projection=None):
        return next(iter(self.find(query, projection)), None)
    def find(self, query, projection=None):
        rows = [deepcopy(x) for x in self.items if all(x.get(k) == v for k, v in query.items())]
        if projection:
            rows = [{k: v for k, v in x.items() if projection.get(k, 1) != 0} for x in rows]
        return rows
    def insert_one(self, data): self.items.append(deepcopy(data))

db = types.SimpleNamespace()
stub = types.ModuleType('services.db')
stub.get_db = lambda: db
sys.modules['services.db'] = stub
modules = {}
for nombre in ['auth', 'admin']:
    path = pathlib.Path(args.backend) / 'routes' / (nombre + '.py')
    spec = importlib.util.spec_from_file_location('backend_' + nombre, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    modules[nombre] = module

class PermisosBackend(unittest.TestCase):
    def setUp(self):
        db.users = Collection([
            {'_id': 'cliente', 'name': 'Cliente prueba', 'email': 'cliente@example.test', 'password': generate_password_hash('Prueba123!'), 'role': 'user'},
            {'_id': 'admin', 'name': 'Admin prueba', 'email': 'admin@example.test', 'password': generate_password_hash('Prueba123!'), 'role': 'admin'}
        ])
        db.projects = Collection()
        self.app = Flask(__name__)
        self.app.config.update(TESTING=True, JWT_SECRET_KEY='clave-aislada-de-pruebas-de-mas-de-32-caracteres')
        JWTManager(self.app)
        self.app.register_blueprint(modules['auth'].auth_bp, url_prefix='/api/auth')
        self.app.register_blueprint(modules['admin'].admin_bp, url_prefix='/api/admin')
        self.client = self.app.test_client()
    def token(self, identity, **claims):
        with self.app.app_context(): return create_access_token(identity=identity, additional_claims=claims)
    def cab(self, identity, **claims): return {'Authorization': 'Bearer ' + self.token(identity, **claims)}
    def test_01_sin_jwt(self):
        self.assertEqual(self.client.get('/api/admin/users').status_code, 401)
    def test_02_cliente_no_admin(self):
        self.assertEqual(self.client.get('/api/admin/users', headers=self.cab('cliente')).status_code, 403)
        self.assertEqual(self.client.get('/api/admin/projects', headers=self.cab('cliente')).status_code, 403)
    def test_03_admin_si(self):
        r = self.client.get('/api/admin/users', headers=self.cab('admin'))
        self.assertEqual(r.status_code, 200)
        self.assertEqual(len(r.json), 2)
        self.assertTrue(all('password' not in u for u in r.json))
    def test_04_claim_no_eleva_rol(self):
        self.assertEqual(self.client.get('/api/admin/users', headers=self.cab('cliente', role='admin')).status_code, 403)
    def test_05_cambio_rol_revoca(self):
        headers = self.cab('admin')
        db.users.items[1]['role'] = 'user'
        self.assertEqual(self.client.get('/api/admin/users', headers=headers).status_code, 403)
    def test_06_login_real(self):
        r = self.client.post('/api/auth/login', json={'email': 'cliente@example.test', 'password': 'Prueba123!'})
        self.assertEqual(r.status_code, 200)
        me = self.client.get('/api/auth/me', headers={'Authorization': 'Bearer ' + r.json['token']})
        self.assertEqual(me.json['role'], 'user')
        self.assertNotIn('password', me.json)
    def test_07_login_incorrecto(self):
        r = self.client.post('/api/auth/login', json={'email': 'cliente@example.test', 'password': 'incorrecta'})
        self.assertEqual(r.status_code, 401)
    def test_08_registro_no_crea_admin(self):
        r = self.client.post('/api/auth/register', json={'email': 'nuevo@example.test', 'name': 'Nuevo', 'password': 'Prueba123!', 'role': 'admin'})
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.json['user']['role'], 'user')
        self.assertNotEqual(db.users.items[-1]['password'], 'Prueba123!')

unittest.main(argv=[sys.argv[0]], verbosity=2)
