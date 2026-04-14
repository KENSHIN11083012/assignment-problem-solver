import pytest
import json
from app import create_app

@pytest.fixture
def client():
    app = create_app()
    app.config['TESTING'] = True

    with app.test_client() as client:
        yield client

class TestAssignmentAPI:

    def test_health(self, client):
        """Test health endpoint"""
        response = client.get('/api/health')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['status'] == 'success'

    def test_solve_3x3(self, client):
        """Test resolver 3x3"""
        payload = {
            'matrix': [[4, 8, 7], [5, 9, 5], [7, 6, 8]],
            'type': 'minimize'
        }
        response = client.post('/api/solve', json=payload)

        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['status'] == 'success'
        assert data['data']['total_cost'] == 15

    def test_solve_4x4(self, client):
        """Test resolver 4x4 (óptimo real = 21, verificado por fuerza bruta)"""
        payload = {
            'matrix': [[1, 4, 6, 3], [9, 7, 10, 9], [4, 8, 7, 8], [8, 9, 8, 6]],
            'type': 'minimize'
        }
        response = client.post('/api/solve', json=payload)

        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['data']['total_cost'] == 21

    def test_solve_invalid_negative(self, client):
        """Test matriz con valores negativos"""
        payload = {
            'matrix': [[-1, 2], [3, 4]],
            'type': 'minimize'
        }
        response = client.post('/api/solve', json=payload)

        assert response.status_code == 400
        data = json.loads(response.data)
        assert data['status'] == 'error'

    def test_solve_invalid_type(self, client):
        """Test tipo inválido"""
        payload = {
            'matrix': [[1, 2], [3, 4]],
            'type': 'invalid_type'
        }
        response = client.post('/api/solve', json=payload)

        assert response.status_code == 400

    def test_validate_valid(self, client):
        """Test validación de matriz válida"""
        payload = {'matrix': [[1, 2], [3, 4]]}
        response = client.post('/api/validate', json=payload)

        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['data']['valid'] == True

    def test_validate_invalid(self, client):
        """Test validación de matriz inválida"""
        payload = {'matrix': [[1]]}
        response = client.post('/api/validate', json=payload)

        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['data']['valid'] == False

    def test_examples(self, client):
        """Test obtener ejemplos"""
        response = client.get('/api/examples')

        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data['data']['examples']) > 0

if __name__ == '__main__':
    pytest.main([__file__, '-v'])
