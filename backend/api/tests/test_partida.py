import pytest
from django.contrib.auth import get_user_model
from api.models.juego import Juego
from api.models.partida import Partida

Usuario = get_user_model()

@pytest.fixture
def test_data():
    usuario = Usuario.objects.create_user(username='player1', password='password123')
    juego = Juego.objects.create(
        tipo='crucigrama',
        modalidad='diario',
        estado='publicado',
        datos={'letras': ['a', 'b', 'c']}
    )
    return {'usuario': usuario, 'juego': juego}

@pytest.mark.django_db
def test_flujo_partida(test_data):
    # Iniciar partida
    partida = Partida.objects.create(
        usuario=test_data['usuario'],
        juego=test_data['juego'],
        estado_actual={'1_1': 'a'},
        pistas_utilizadas=['1_1']
    )
    assert partida.estado_partida == 'en_progreso'
    
    # Modificar JSONField
    partida.estado_actual['1_2'] = 'b'
    partida.save()
    
    # Recuperar de DB y verificar integridad
    partida_recuperada = Partida.objects.get(id=partida.id)
    assert partida_recuperada.estado_actual.get('1_2') == 'b'
    assert partida_recuperada.pistas_utilizadas == ['1_1']
