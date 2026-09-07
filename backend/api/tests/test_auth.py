import pytest
from django.urls import reverse
from rest_framework.test import APIClient

@pytest.fixture
def api_client():
    return APIClient()

@pytest.mark.django_db
def test_google_login_endpoint_exists(api_client):
    url = reverse('google_login')
    # Debería devolver 400 Bad Request porque no se envía access_token ni código
    response = api_client.post(url, {})
    assert response.status_code == 400
