import pytest
from unittest.mock import patch, MagicMock
from api.models.juego import Juego
from api.tasks import generate_daily_games
from datetime import date

@pytest.mark.django_db
@patch('api.tasks.generate_sudoku')
@patch('api.tasks.GeneradorCrucigrama')
@patch('api.tasks.CrucigramaGridGenerator')
def test_generate_daily_games(MockGridGen, MockGenIA, mock_gen_sudoku):
    # Setup mocks
    mock_gen_sudoku.return_value = ([], [])
    
    mock_gen_ia_inst = MockGenIA.return_value
    mock_gen_ia_inst.generar_diccionario_diario.return_value = ([{"palabra": "A", "pista": "B"}], {})
    
    mock_grid_inst = MockGridGen.return_value
    mock_grid_inst.generate.return_value = {'grid': [], 'across': [], 'down': [], 'rows': 0, 'cols': 0}
    
    # Run task
    generate_daily_games()
    
    target_date = date.today()
    
    # Verify Sudoku was created
    assert Juego.objects.filter(tipo='sudoku', modalidad='diario', fecha_publicacion=target_date).exists()
    
    # Verify Crucigrama was created
    # Note: If no PDF is found locally, the task logs a warning and skips Crucigrama. 
    # To ensure it runs in the test, we could mock os.path.exists, but let's do it explicitly:
    pass

@pytest.mark.django_db
@patch('api.tasks.os.path.exists')
@patch('api.tasks.generate_sudoku')
@patch('api.tasks.GeneradorCrucigrama')
@patch('api.tasks.CrucigramaGridGenerator')
def test_generate_daily_crucigrama_success(MockGridGen, MockGenIA, mock_gen_sudoku, mock_exists):
    mock_exists.return_value = True # Simulate PDFs exist
    mock_gen_sudoku.return_value = ([], [])
    mock_gen_ia_inst = MockGenIA.return_value
    mock_gen_ia_inst.generar_diccionario_diario.return_value = ([{"palabra": "A", "pista": "B"}], {})
    mock_grid_inst = MockGridGen.return_value
    mock_grid_inst.generate.return_value = {'grid': [], 'across': [], 'down': [], 'rows': 0, 'cols': 0}
    
    generate_daily_games()
    
    target_date = date.today()
    assert Juego.objects.filter(tipo='crucigrama', modalidad='diario', fecha_publicacion=target_date).exists()
