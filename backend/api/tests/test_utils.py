import pytest
from unittest.mock import patch, MagicMock
from api.utils.sudoku import generate_sudoku
from api.utils.crucigrama import GeneradorCrucigrama, CrucigramaGridGenerator

def test_generate_sudoku():
    initial, solution = generate_sudoku()
    
    assert len(initial) == 9
    assert len(initial[0]) == 9
    assert len(solution) == 9
    assert len(solution[0]) == 9
    
    # Check that solution is completely filled
    for r in range(9):
        for c in range(9):
            assert solution[r][c] != 0
            assert 1 <= solution[r][c] <= 9

@patch('api.utils.crucigrama.genai.Client')
def test_generador_crucigrama_mock(MockClient):
    # Setup mock
    mock_client_instance = MockClient.return_value
    mock_response = MagicMock()
    mock_response.text = '{"definiciones": [{"palabra": "TEST", "pista": "A test word"}, {"palabra": "MOCK", "pista": "A mock word"}]}'
    mock_response.usage_metadata.prompt_token_count = 10
    mock_response.usage_metadata.total_token_count = 20
    
    mock_client_instance.models.generate_content.return_value = mock_response
    mock_file = MagicMock()
    mock_file.name = "dummy_file"
    mock_client_instance.files.upload.return_value = mock_file
    
    generador = GeneradorCrucigrama()
    definiciones, token_usage = generador.generar_diccionario_diario(["dummy_path.pdf"])
    
    assert len(definiciones) == 2
    assert definiciones[0]["palabra"] == "TEST"
    assert token_usage['prompt_tokens'] == 10
    
    # Verify files were deleted
    mock_client_instance.files.delete.assert_called_with(name="dummy_file")

def test_crucigrama_grid_generator():
    words = [
        {"palabra": "HOLA", "pista": "Saludo"},
        {"palabra": "OLA", "pista": "Mar"},
    ]
    gen = CrucigramaGridGenerator()
    res = gen.generate(words, target_total=2)
    
    assert res is not None
    assert 'grid' in res
    assert 'across' in res
    assert 'down' in res
    
    # Grid should be a 2D array
    assert len(res['grid']) > 0
    assert len(res['grid'][0]) > 0
