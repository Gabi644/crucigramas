import json
import logging
import random
from typing import Dict, Any, List, Tuple
from django.conf import settings
from pydantic import BaseModel, Field
from google import genai
from google.genai import types

logger = logging.getLogger(__name__)

class Definicion(BaseModel):
    palabra: str = Field(description='Palabra en mayúsculas, sin espacios ni caracteres especiales')
    pista: str = Field(description='Definición críptica o directa, imitando el estilo de los documentos adjuntos')

class LoteDefiniciones(BaseModel):
    definiciones: List[Definicion]

class GeneradorCrucigrama:
    MODELOS_FALLBACK = [
        'gemini-3.6-flash',
        'gemini-3.5-flash',
        'gemini-3.5-flash-lite',
        'gemini-3.1-flash-lite',
        'gemini-3-flash',
        'gemini-2.5-flash',
        'gemini-2.5-flash-lite',
    ]

    def __init__(self):
        if not hasattr(settings, 'GOOGLE_API_KEY') or not settings.GOOGLE_API_KEY:
            raise ValueError('GOOGLE_API_KEY no está configurada')
        
        self.client = genai.Client(api_key=settings.GOOGLE_API_KEY)
        self.current_model_index = 0

    def generar_diccionario_diario(self, rutas_pdfs: List[str]) -> Tuple[List[Dict[str, str]], Dict[str, Any]]:
        archivos_subidos = []
        try:
            for ruta in rutas_pdfs:
                archivo = self.client.files.upload(file=ruta)
                archivos_subidos.append(archivo)
        except Exception as e:
            logger.error(f"Error subiendo archivos a Gemini: {e}")
            raise

        prompt = '''
        Eres un experto creador de crucigramas y autodefinidos.
        Analiza detenidamente el estilo, tono, humor y dificultad de las definiciones en los documentos adjuntos.
        Genera una lista de entre 80 y 120 palabras nuevas con sus respectivas pistas, imitando exactamente ese estilo.
        
        REGLA ESTRICTA: NO generes ninguna estructura de grilla ni coordenadas espaciales. 
        Tu única tarea es proveer la materia prima (palabras y pistas).
        '''

        last_exception = None
        for i in range(self.current_model_index, len(self.MODELOS_FALLBACK)):
            model_name = self.MODELOS_FALLBACK[i]
            try:
                response = self.client.models.generate_content(
                    model=model_name,
                    contents=[*archivos_subidos, prompt],
                    config=types.GenerateContentConfig(
                        response_mime_type='application/json',
                        response_schema=LoteDefiniciones,
                    )
                )
                
                token_usage = {}
                if response.usage_metadata:
                    token_usage = {
                        'prompt_tokens': response.usage_metadata.prompt_token_count,
                        'total_tokens': response.usage_metadata.total_token_count
                    }
                
                content = response.text
                if not content:
                    raise ValueError('Respuesta vacía del modelo.')
                    
                datos = json.loads(content)
                lote_validado = LoteDefiniciones(**datos)
                
                logger.info(f'Modelo {model_name} generó {len(lote_validado.definiciones)} palabras exitosamente.')
                self.current_model_index = i
                
                for archivo in archivos_subidos:
                    self.client.files.delete(name=archivo.name)
                    
                return [def_obj.model_dump() for def_obj in lote_validado.definiciones], token_usage
                
            except Exception as e:
                last_exception = e
                error_msg = str(e).lower()
                is_429 = '429' in error_msg or 'quota' in error_msg or '503' in error_msg
                
                if is_429:
                    logger.warning(f'Servidor ocupado o cuota excedida en {model_name}. Intentando con el siguiente...')
                    continue
                else:
                    for archivo in archivos_subidos:
                        try: self.client.files.delete(name=archivo.name)
                        except: pass
                    logger.error(f'Error inesperado usando {model_name}: {str(e)}')
                    raise ValueError(f'Error procesando JSON de {model_name}: {str(e)}')
                    
        for archivo in archivos_subidos:
            try: self.client.files.delete(name=archivo.name)
            except: pass
        raise Exception(f'Todos los modelos fallaron. Último error: {str(last_exception)}')

class CrucigramaGridGenerator:
    def __init__(self):
        self.grid = {}
        self.placed_words = []
        self.min_row = 0
        self.max_row = 0
        self.min_col = 0
        self.max_col = 0

    def generate(self, words_with_clues, target_total=56):
        # Sort by length descending for better interlocking chances
        words = sorted(words_with_clues, key=lambda x: len(x['palabra']), reverse=True)
        if not words:
            return None
            
        # Try multiple times and keep the best grid
        best_placed = []
        best_grid = {}
        best_bounds = (0,0,0,0)

        for attempt in range(15):
            self.grid = {}
            self.placed_words = []
            self.min_row = self.max_row = self.min_col = self.max_col = 0
            
            unplaced = words.copy()
            if attempt > 0:
                import random
                random.shuffle(unplaced)
                
            if not unplaced: break
            
            first = unplaced.pop(0)
            self._place_word(first['palabra'], 0, 0, 'H', first['pista'])
            
            progress = True
            while progress and unplaced:
                progress = False
                for w_obj in unplaced[:]:
                    palabra = w_obj['palabra']
                    pista = w_obj['pista']
                    best_placement = None
                    min_distance = 9999
                    
                    # Probar todas las intersecciones posibles (Algo 3: Centrado Compacto)
                    for pw in self.placed_words:
                        for i, char in enumerate(palabra):
                            for j, p_char in enumerate(pw['word']):
                                if char == p_char:
                                    if pw['direction'] == 'H':
                                        r = pw['row'] - i
                                        c = pw['col'] + j
                                        if self._can_place(palabra, r, c, 'V'):
                                            dist = abs(r + len(palabra)/2) + abs(c)
                                            if dist < min_distance:
                                                min_distance = dist
                                                best_placement = (palabra, r, c, 'V', pista)
                                    else:
                                        r = pw['row'] + j
                                        c = pw['col'] - i
                                        if self._can_place(palabra, r, c, 'H'):
                                            dist = abs(r) + abs(c + len(palabra)/2)
                                            if dist < min_distance:
                                                min_distance = dist
                                                best_placement = (palabra, r, c, 'H', pista)
                                                
                    if best_placement:
                        self._place_word(*best_placement)
                        unplaced.remove(w_obj)
                        progress = True
                        if len(self.placed_words) >= target_total:
                            break
                            
                if len(self.placed_words) >= target_total:
                    break
                    
            if len(self.placed_words) > len(best_placed):
                best_placed = list(self.placed_words)
                best_grid = dict(self.grid)
                best_bounds = (self.min_row, self.max_row, self.min_col, self.max_col)
                if len(best_placed) >= target_total:
                    break

        self.placed_words = best_placed
        self.grid = best_grid
        self.min_row, self.max_row, self.min_col, self.max_col = best_bounds
        
        return self.to_frontend_format()

    def _try_place(self, w):
        palabra = w['palabra']
        # Intersections
        random.shuffle(self.placed_words)
        for pw in self.placed_words:
            for i, char in enumerate(palabra):
                for j, p_char in enumerate(pw['word']):
                    if char == p_char:
                        if pw['direction'] == 'H':
                            r = pw['row'] - i
                            c = pw['col'] + j
                            if self._can_place(palabra, r, c, 'V'):
                                self._place_word(palabra, r, c, 'V', w['pista'])
                                return True
                        else:
                            r = pw['row'] + j
                            c = pw['col'] - i
                            if self._can_place(palabra, r, c, 'H'):
                                self._place_word(palabra, r, c, 'H', w['pista'])
                                return True
        return False

    def _can_place(self, word, row, col, direction):
        # Calculate what the new bounds would be
        new_min_row = min(self.min_row, row) if self.placed_words else row
        new_min_col = min(self.min_col, col) if self.placed_words else col
        
        if direction == 'H':
            new_max_row = max(self.max_row, row) if self.placed_words else row
            new_max_col = max(self.max_col, col + len(word) - 1) if self.placed_words else col + len(word) - 1
        else:
            new_max_row = max(self.max_row, row + len(word) - 1) if self.placed_words else row + len(word) - 1
            new_max_col = max(self.max_col, col) if self.placed_words else col
            
        if new_max_row - new_min_row + 1 > 18:
            return False
        if new_max_col - new_min_col + 1 > 18:
            return False

        if direction == 'H':
            if self.grid.get((row, col - 1)) is not None: return False
            if self.grid.get((row, col + len(word))) is not None: return False
            
            for i in range(len(word)):
                r, c = row, col + i
                existing = self.grid.get((r, c))
                if existing == word[i]:
                    continue
                elif existing is not None:
                    return False
                else:
                    if self.grid.get((r - 1, c)) is not None: return False
                    if self.grid.get((r + 1, c)) is not None: return False
        else:
            if self.grid.get((row - 1, col)) is not None: return False
            if self.grid.get((row + len(word), col)) is not None: return False
            
            for i in range(len(word)):
                r, c = row + i, col
                existing = self.grid.get((r, c))
                if existing == word[i]:
                    continue
                elif existing is not None:
                    return False
                else:
                    if self.grid.get((r, c - 1)) is not None: return False
                    if self.grid.get((r, c + 1)) is not None: return False
        return True

    def _place_word(self, word, row, col, direction, clue):
        self.placed_words.append({
            'word': word, 'row': row, 'col': col, 'direction': direction, 'clue': clue
        })
        for i in range(len(word)):
            r = row if direction == 'H' else row + i
            c = col + i if direction == 'H' else col
            self.grid[(r, c)] = word[i]
            if r < self.min_row: self.min_row = r
            if r > self.max_row: self.max_row = r
            if c < self.min_col: self.min_col = c
            if c > self.max_col: self.max_col = c

    def to_frontend_format(self):
        # Calculate width and height
        rows = self.max_row - self.min_row + 1
        cols = self.max_col - self.min_col + 1
        
        # Sort words to assign numbers (top-to-bottom, left-to-right)
        self.placed_words.sort(key=lambda w: (w['row'], w['col']))
        
        clues_h = []
        clues_v = []
        
        # Grid format: 0=black, letter=solution
        frontend_grid = [[0 for _ in range(cols)] for _ in range(rows)]
        
        number = 1
        positions_numbered = {}
        
        for w in self.placed_words:
            # Shift coordinates relative to 0,0
            r = w['row'] - self.min_row
            c = w['col'] - self.min_col
            
            w_info = {
                'number': 0,
                'row': r,
                'col': c,
                'answer': w['word'],
                'clue': w['clue'],
                'length': len(w['word'])
            }
            
            pos = (r, c)
            if pos not in positions_numbered:
                positions_numbered[pos] = number
                number += 1
                
            w_info['number'] = positions_numbered[pos]
            
            if w['direction'] == 'H':
                clues_h.append(w_info)
                for i in range(len(w['word'])):
                    frontend_grid[r][c+i] = w['word'][i]
            else:
                clues_v.append(w_info)
                for i in range(len(w['word'])):
                    frontend_grid[r+i][c] = w['word'][i]

        return {
            'grid': frontend_grid,
            'rows': rows,
            'cols': cols,
            'across': clues_h,
            'down': clues_v
        }
