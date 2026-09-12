import random
import time

WORDS = [
    {"palabra": "PERRO", "pista": "A"}, {"palabra": "GATO", "pista": "A"}, {"palabra": "CASA", "pista": "A"}, 
    {"palabra": "ARBOL", "pista": "A"}, {"palabra": "MESA", "pista": "A"}, {"palabra": "SILLA", "pista": "A"}, 
    {"palabra": "COMPUTADORA", "pista": "A"}, {"palabra": "RATON", "pista": "A"}, {"palabra": "TECLADO", "pista": "A"}, 
    {"palabra": "PANTALLA", "pista": "A"}, {"palabra": "CABLE", "pista": "A"}, {"palabra": "LUZ", "pista": "A"}, 
    {"palabra": "SOL", "pista": "A"}, {"palabra": "LUNA", "pista": "A"}, {"palabra": "ESTRELLA", "pista": "A"}, 
    {"palabra": "CIELO", "pista": "A"}, {"palabra": "NUBE", "pista": "A"}, {"palabra": "LLUVIA", "pista": "A"}, 
    {"palabra": "VIENTO", "pista": "A"}, {"palabra": "NIEVE", "pista": "A"}, {"palabra": "FRIO", "pista": "A"},
    {"palabra": "CALOR", "pista": "A"}, {"palabra": "VERANO", "pista": "A"}, {"palabra": "INVIERNO", "pista": "A"}, 
    {"palabra": "PRIMAVERA", "pista": "A"}, {"palabra": "OTONO", "pista": "A"}, {"palabra": "HOJA", "pista": "A"}, 
    {"palabra": "FLOR", "pista": "A"}, {"palabra": "TIERRA", "pista": "A"}, {"palabra": "AGUA", "pista": "A"}, 
    {"palabra": "FUEGO", "pista": "A"}, {"palabra": "AIRE", "pista": "A"}, {"palabra": "MAR", "pista": "A"}, 
    {"palabra": "RIO", "pista": "A"}, {"palabra": "LAGO", "pista": "A"}, {"palabra": "OCEANO", "pista": "A"},
    {"palabra": "MONTONA", "pista": "A"}, {"palabra": "VALLE", "pista": "A"}, {"palabra": "BOSQUE", "pista": "A"}, 
    {"palabra": "DESIERTO", "pista": "A"}, {"palabra": "ARENA", "pista": "A"}, {"palabra": "PIEDRA", "pista": "A"}, 
    {"palabra": "ROCA", "pista": "A"}, {"palabra": "ORO", "pista": "A"}, {"palabra": "PLATA", "pista": "A"}, 
    {"palabra": "COBRE", "pista": "A"}, {"palabra": "HIERRO", "pista": "A"}, {"palabra": "ACERO", "pista": "A"}, 
    {"palabra": "MADERA", "pista": "A"}, {"palabra": "CRISTAL", "pista": "A"},
    {"palabra": "VIDRIO", "pista": "A"}, {"palabra": "PLASTICO", "pista": "A"}, {"palabra": "PAPEL", "pista": "A"}, 
    {"palabra": "CARTON", "pista": "A"}, {"palabra": "LIBRO", "pista": "A"}, {"palabra": "REVISTA", "pista": "A"}, 
    {"palabra": "DIARIO", "pista": "A"}, {"palabra": "CARTA", "pista": "A"}, {"palabra": "SOBRE", "pista": "A"}, 
    {"palabra": "SELLO", "pista": "A"}, {"palabra": "FIRMA", "pista": "A"}, {"palabra": "NOMBRE", "pista": "A"}, 
    {"palabra": "APELLIDO", "pista": "A"}, {"palabra": "EDAD", "pista": "A"},
    {"palabra": "ALTURA", "pista": "A"}, {"palabra": "PESO", "pista": "A"}, {"palabra": "COLOR", "pista": "A"}, 
    {"palabra": "FORMA", "pista": "A"}, {"palabra": "TAMANO", "pista": "A"}, {"palabra": "CIRCULO", "pista": "A"}, 
    {"palabra": "CUADRADO", "pista": "A"}, {"palabra": "TRIANGULO", "pista": "A"}, {"palabra": "RECTANGULO", "pista": "A"}, 
    {"palabra": "LINEA", "pista": "A"}, {"palabra": "PUNTO", "pista": "A"}, {"palabra": "NUMERO", "pista": "A"}, 
    {"palabra": "LETRA", "pista": "A"}, {"palabra": "PALABRA", "pista": "A"},
    {"palabra": "FRASE", "pista": "A"}, {"palabra": "ORACION", "pista": "A"}, {"palabra": "TEXTO", "pista": "A"}, 
    {"palabra": "CUENTO", "pista": "A"}, {"palabra": "NOVELA", "pista": "A"}, {"palabra": "POESIA", "pista": "A"}, 
    {"palabra": "CANCION", "pista": "A"}, {"palabra": "MUSICA", "pista": "A"}, {"palabra": "SONIDO", "pista": "A"}, 
    {"palabra": "RUIDO", "pista": "A"}, {"palabra": "SILENCIO", "pista": "A"}, {"palabra": "VOZ", "pista": "A"}, 
    {"palabra": "CANTO", "pista": "A"}, {"palabra": "GRITO", "pista": "A"},
    {"palabra": "LLANTO", "pista": "A"}, {"palabra": "RISA", "pista": "A"}, {"palabra": "SONRISA", "pista": "A"}, 
    {"palabra": "ALEGRIA", "pista": "A"}, {"palabra": "TRISTEZA", "pista": "A"}, {"palabra": "ENOJO", "pista": "A"}, 
    {"palabra": "MIEDO", "pista": "A"}, {"palabra": "SORPRESA", "pista": "A"}, {"palabra": "AMOR", "pista": "A"}, 
    {"palabra": "ODIO", "pista": "A"}, {"palabra": "PAZ", "pista": "A"}, {"palabra": "GUERRA", "pista": "A"}, 
    {"palabra": "VIDA", "pista": "A"}, {"palabra": "MUERTE", "pista": "A"},
    {"palabra": "TIEMPO", "pista": "A"}, {"palabra": "HORA", "pista": "A"}, {"palabra": "MINUTO", "pista": "A"}, 
    {"palabra": "SEGUNDO", "pista": "A"}, {"palabra": "DIA", "pista": "A"}, {"palabra": "NOCHE", "pista": "A"}, 
    {"palabra": "MANANA", "pista": "A"}, {"palabra": "TARDE", "pista": "A"}, {"palabra": "SEMANA", "pista": "A"}, 
    {"palabra": "MES", "pista": "A"}, {"palabra": "ANO", "pista": "A"}, {"palabra": "SIGLO", "pista": "A"}, 
    {"palabra": "MUNDO", "pista": "A"}, {"palabra": "UNIVERSO", "pista": "A"}
]

class Algo4_DenseTouching:
    """Permite palabras adyacentes paralelas, maximizando intersecciones"""
    def __init__(self, max_size=20):
        self.max_size = max_size
        self.grid = {}
        self.placed_words = []
        self.min_row = self.max_row = self.min_col = self.max_col = 0

    def _can_place_dense(self, word, row, col, direction):
        new_min_row = min(self.min_row, row) if self.placed_words else row
        new_min_col = min(self.min_col, col) if self.placed_words else col
        if direction == 'H':
            new_max_row = max(self.max_row, row) if self.placed_words else row
            new_max_col = max(self.max_col, col + len(word) - 1) if self.placed_words else col + len(word) - 1
        else:
            new_max_row = max(self.max_row, row + len(word) - 1) if self.placed_words else row + len(word) - 1
            new_max_col = max(self.max_col, col) if self.placed_words else col
            
        if new_max_row - new_min_row + 1 > self.max_size: return False
        if new_max_col - new_min_col + 1 > self.max_size: return False

        # ONLY check exact letter matches or empty spots. Ignore adjacent parallel letters!
        for i in range(len(word)):
            r = row if direction == 'H' else row + i
            c = col + i if direction == 'H' else col
            existing = self.grid.get((r, c))
            if existing is not None and existing != word[i]:
                return False
                
        # We must also ensure the cell BEFORE and AFTER the word is empty so words don't merge into one long string
        if direction == 'H':
            if self.grid.get((row, col - 1)) is not None: return False
            if self.grid.get((row, col + len(word))) is not None: return False
        else:
            if self.grid.get((row - 1, col)) is not None: return False
            if self.grid.get((row + len(word), col)) is not None: return False
            
        return True

    def generate(self, word_list, attempts=15):
        words = sorted(word_list, key=lambda x: len(x['palabra']), reverse=True)
        best_placed = []
        best_grid = None
        for attempt in range(attempts):
            self.grid = {}
            self.placed_words = []
            self.min_row = self.max_row = self.min_col = self.max_col = 0
            unplaced = words.copy()
            if attempt > 0: random.shuffle(unplaced)
            if not unplaced: break
            
            first = unplaced.pop(0)
            self._place_word(first['palabra'], 0, 0, 'H', first['pista'])
            
            progress = True
            while progress and unplaced:
                progress = False
                for w_obj in unplaced[:]:
                    palabra = w_obj['palabra']
                    best_placement = None
                    max_intersections = -1
                    
                    for pw in self.placed_words:
                        for i, char in enumerate(palabra):
                            for j, p_char in enumerate(pw['word']):
                                if char == p_char:
                                    if pw['direction'] == 'H':
                                        r, c = pw['row'] - i, pw['col'] + j
                                        if self._can_place_dense(palabra, r, c, 'V'):
                                            inter = sum(1 for k in range(len(palabra)) if self.grid.get((r+k, c)) == palabra[k])
                                            if inter > max_intersections:
                                                max_intersections = inter
                                                best_placement = (palabra, r, c, 'V', w_obj['pista'])
                                    else:
                                        r, c = pw['row'] + j, pw['col'] - i
                                        if self._can_place_dense(palabra, r, c, 'H'):
                                            inter = sum(1 for k in range(len(palabra)) if self.grid.get((r, c+k)) == palabra[k])
                                            if inter > max_intersections:
                                                max_intersections = inter
                                                best_placement = (palabra, r, c, 'H', w_obj['pista'])
                    
                    if best_placement:
                        self._place_word(*best_placement)
                        unplaced.remove(w_obj)
                        progress = True
            if len(self.placed_words) > len(best_placed):
                best_placed = list(self.placed_words)
                best_grid = self.render()
        return best_placed, best_grid

    def _place_word(self, word, row, col, direction, pista):
        self.placed_words.append({'word': word, 'row': row, 'col': col, 'direction': direction, 'pista': pista})
        for i in range(len(word)):
            r = row if direction == 'H' else row + i
            c = col + i if direction == 'H' else col
            self.grid[(r, c)] = word[i]
            if r < self.min_row: self.min_row = r
            if r > self.max_row: self.max_row = r
            if c < self.min_col: self.min_col = c
            if c > self.max_col: self.max_col = c

    def render(self):
        if not self.placed_words: return "Vacio"
        output = []
        for r in range(self.min_row, self.max_row + 1):
            row_str = ""
            for c in range(self.min_col, self.max_col + 1):
                char = self.grid.get((r, c))
                row_str += char if char else '.'
            output.append(row_str)
        return "\\n".join(output)


if __name__ == '__main__':
    start = time.time()
    algo = Algo4_DenseTouching(20)
    placed, grid = algo.generate(WORDS, attempts=15)
    elapsed = time.time() - start
    
    with open("results_algo4.md", "w") as f:
        f.write("# Algo 4: Denso (Paralelas Permitidas)\\n")
        f.write(f"- **Palabras colocadas:** {len(placed)}\\n")
        f.write(f"- **Tiempo:** {elapsed:.2f}s\\n")
        f.write("```text\\n" + grid + "\\n```\\n")
    print(f"Terminado. {len(placed)} palabras.")
