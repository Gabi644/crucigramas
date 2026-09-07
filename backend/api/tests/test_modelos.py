import pytest
from django.contrib.auth import get_user_model
from api.models.juego import Juego

Usuario = get_user_model()

@pytest.mark.django_db
def test_creacion_usuario():
    usuario = Usuario.objects.create_user(username='testuser', password='password123')
    assert usuario.saldo_pistas == 0
    assert usuario.avatar is None

@pytest.mark.django_db
def test_creacion_juego():
    juego = Juego.objects.create(
        tipo='sudoku',
        modalidad='diario',
        datos={'grid': 'example'}
    )
    assert juego.estado == 'reserva'
    assert juego.datos == {'grid': 'example'}
