import pytest
from unittest.mock import patch
from rest_framework.test import APIClient


@pytest.mark.django_db
def test_health_check():
    client = APIClient()
    response = client.get('/api/health/')
    assert response.status_code == 200
    assert response.json() == {'status': 'ok'}


@pytest.mark.django_db
def test_cron_generate_daily_games_missing_server_secret(settings):
    settings.CRON_SECRET = ''
    client = APIClient()
    response = client.post('/api/cron/generate-daily-games/')
    assert response.status_code == 503


@pytest.mark.django_db
def test_cron_generate_daily_games_invalid_secret(settings):
    settings.CRON_SECRET = 'super-secret-token'
    client = APIClient()
    response = client.post(
        '/api/cron/generate-daily-games/',
        HTTP_AUTHORIZATION='Bearer wrong-token',
    )
    assert response.status_code == 403


@pytest.mark.django_db
@patch('api.views.system.generate_daily_games')
def test_cron_generate_daily_games_success(mock_generate, settings):
    settings.CRON_SECRET = 'super-secret-token'
    client = APIClient()
    response = client.post(
        '/api/cron/generate-daily-games/',
        HTTP_AUTHORIZATION='Bearer super-secret-token',
    )
    assert response.status_code == 200
    mock_generate.assert_called_once()
    data = response.json()
    assert data['status'] == 'ok'
    assert 'games' in data
