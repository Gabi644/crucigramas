import pytest
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model
from api.models.juego import Juego
from unittest.mock import patch

Usuario = get_user_model()

@pytest.fixture
def api_client():
    return APIClient()

@pytest.fixture
def auth_client(api_client):
    user = Usuario.objects.create_user(username='test_api', password='password123')
    api_client.force_authenticate(user=user)
    return api_client, user

@pytest.mark.django_db
def test_juego_arcade_sudoku(auth_client):
    client, user = auth_client
    
    # 1. Fetch arcade game (should generate a new one because none exist)
    response = client.get('/api/juegos/arcade/?tipo=sudoku')
    assert response.status_code == 200
    data = response.json()
    assert 'id' in data
    assert 'time_remaining' in data
    assert data['time_remaining'] == 1800 # 30 mins for sudoku
    
    # Verify it was saved in DB
    assert Juego.objects.filter(tipo='sudoku', modalidad='arcade').count() == 1
    
    # 2. Fetch again, should return the SAME game with updated time_remaining (which will be slightly < 1800)
    response2 = client.get('/api/juegos/arcade/?tipo=sudoku')
    assert response2.status_code == 200
    data2 = response2.json()
    assert data2['id'] == data['id']
    assert 0 < data2['time_remaining'] <= 1800

@pytest.mark.django_db
@patch('api.views.juego.GeneradorCrucigrama')
@patch('api.views.juego.CrucigramaGridGenerator')
def test_juego_arcade_crucigrama(MockGridGen, MockGenIA, auth_client):
    client, user = auth_client
    
    # Mock IA and Grid Gen
    mock_gen_ia_inst = MockGenIA.return_value
    mock_gen_ia_inst.generar_diccionario_diario.return_value = ([{"palabra": "A", "pista": "B"}], {})
    
    mock_grid_inst = MockGridGen.return_value
    mock_grid_inst.generate.return_value = {'grid': [], 'across': [], 'down': [], 'rows': 0, 'cols': 0}
    
    response = client.get('/api/juegos/arcade/?tipo=crucigrama')
    assert response.status_code == 200
    data = response.json()
    assert data['time_remaining'] == 3600 # 1 hour for crucigrama

@pytest.mark.django_db
def test_partida_updates(auth_client):
    client, user = auth_client
    juego = Juego.objects.create(tipo='sudoku', modalidad='diario', datos={'initial': [], 'solution': []})
    
    # Start match
    response = client.post('/api/partidas/', {
        'juego': juego.id,
        'estado_actual': {},
        'pistas_utilizadas': []
    }, format='json')
    assert response.status_code == 201
    partida_id = response.json()['id']
    
    # Update match
    patch_response = client.patch(f'/api/partidas/{partida_id}/', {
        'estado_actual': {'0_0': 5}
    }, format='json')
    
    assert patch_response.status_code == 200
    assert patch_response.json()['estado_actual'] == {'0_0': 5}
