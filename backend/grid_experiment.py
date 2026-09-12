import random
import time

WORDS = [
    "PERRO", "GATO", "CASA", "ARBOL", "MESA", "SILLA", "COMPUTADORA",
    "RATON", "TECLADO", "PANTALLA", "CABLE", "LUZ", "SOL", "LUNA",
    "ESTRELLA", "CIELO", "NUBE", "LLUVIA", "VIENTO", "NIEVE", "FRIO",
    "CALOR", "VERANO", "INVIERNO", "PRIMAVERA", "OTONO", "HOJA", "FLOR",
    "TIERRA", "AGUA", "FUEGO", "AIRE", "MAR", "RIO", "LAGO", "OCEANO",
    "MONTONA", "VALLE", "BOSQUE", "DESIERTO", "ARENA", "PIEDRA", "ROCA",
    "ORO", "PLATA", "COBRE", "HIERRO", "ACERO", "MADERA", "CRISTAL",
    "VIDRIO", "PLASTICO", "PAPEL", "CARTON", "LIBRO", "REVISTA", "DIARIO",
    "CARTA", "SOBRE", "SELLO", "FIRMA", "NOMBRE", "APELLIDO", "EDAD",
    "ALTURA", "PESO", "COLOR", "FORMA", "TAMANO", "CIRCULO", "CUADRADO",
    "TRIANGULO", "RECTANGULO", "LINEA", "PUNTO", "NUMERO", "LETRA", "PALABRA",
    "FRASE", "ORACION", "TEXTO", "CUENTO", "NOVELA", "POESIA", "CANCION",
    "MUSICA", "SONIDO", "RUIDO", "SILENCIO", "VOZ", "CANTO", "GRITO",
    "LLANTO", "RISA", "SONRISA", "ALEGRIA", "TRISTEZA", "ENOJO", "MIEDO",
    "SORPRESA", "AMOR", "ODIO", "PAZ", "GUERRA", "VIDA", "MUERTE",
    "TIEMPO", "HORA", "MINUTO", "SEGUNDO", "DIA", "NOCHE", "MANANA",
    "TARDE", "SEMANA", "MES", "ANO", "SIGLO", "MUNDO", "UNIVERSO"
]

class BaseGridGen:
    def __init__(self, max_size=18):
        self.grid = {}
        self.placed_words = []
        self.min_row = self.max_row = self.min_col = self.max_col = 0
        self.max_size = max_size

    def _can_place(self, word, row, col, direction):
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

        if direction == 'H':
            if self.grid.get((row, col - 1)) is not None: return False
            if self.grid.get((row, col + len(word))) is not None: return False
            for i in range(len(word)):
                r, c = row, col + i
                existing = self.grid.get((r, c))
                if existing == word[i]: continue
                elif existing is not None: return False
                else:
                    if self.grid.get((r - 1, c)) is not None: return False
                    if self.grid.get((r + 1, c)) is not None: return False
        else:
            if self.grid.get((row - 1, col)) is not None: return False
            if self.grid.get((row + len(word), col)) is not None: return False
            for i in range(len(word)):
                r, c = row + i, col
                existing = self.grid.get((r, c))
                if existing == word[i]: continue
                elif existing is not None: return False
                else:
                    if self.grid.get((r, c - 1)) is not None: return False
                    if self.grid.get((r, c + 1)) is not None: return False
        return True

    def _place_word(self, word, row, col, direction):
        self.placed_words.append({'word': word, 'row': row, 'col': col, 'direction': direction})
        for i in range(len(word)):
            r = row if direction == 'H' else row + i
            c = col + i if direction == 'H' else col
            self.grid[(r, c)] = word[i]
            if r < self.min_row: self.min_row = r
            if r > self.max_row: self.max_row = r
            if c < self.min_col: self.min_col = c
            if c > self.max_col: self.max_col = c
            
    def render(self):
        if not self.placed_words:
            return "Vacio"
        output = []
        for r in range(self.min_row, self.max_row + 1):
            row_str = ""
            for c in range(self.min_col, self.max_col + 1):
                char = self.grid.get((r, c))
                row_str += char if char else '.'
            output.append(row_str)
        return "\\n".join(output)

class Algo1_Standard(BaseGridGen):
    """El algoritmo actual: ordena por longitud, toma la primera interseccion valida."""
    def generate(self, word_list, attempts=15):
        words = sorted(word_list, key=len, reverse=True)
        best_placed = []
        best_grid = None
        for attempt in range(attempts):
            self.__init__(self.max_size)
            unplaced = words.copy()
            if attempt > 0: random.shuffle(unplaced)
            if not unplaced: break
            
            self._place_word(unplaced.pop(0), 0, 0, 'H')
            progress = True
            while progress and unplaced:
                progress = False
                for w in unplaced[:]:
                    placed = False
                    for pw in self.placed_words:
                        for i, char in enumerate(w):
                            for j, p_char in enumerate(pw['word']):
                                if char == p_char:
                                    if pw['direction'] == 'H':
                                        r, c = pw['row'] - i, pw['col'] + j
                                        if self._can_place(w, r, c, 'V'):
                                            self._place_word(w, r, c, 'V')
                                            placed = True
                                            break
                                    else:
                                        r, c = pw['row'] + j, pw['col'] - i
                                        if self._can_place(w, r, c, 'H'):
                                            self._place_word(w, r, c, 'H')
                                            placed = True
                                            break
                            if placed: break
                        if placed: break
                    if placed:
                        unplaced.remove(w)
                        progress = True
            if len(self.placed_words) > len(best_placed):
                best_placed = list(self.placed_words)
                best_grid = self.render()
        return best_placed, best_grid

class Algo2_MaxIntersections(BaseGridGen):
    """Evalua TODAS las intersecciones posibles y elige la que más cruces genere (mayor densidad)."""
    def generate(self, word_list, attempts=15):
        words = sorted(word_list, key=len, reverse=True)
        best_placed = []
        best_grid = None
        for attempt in range(attempts):
            self.__init__(self.max_size)
            unplaced = words.copy()
            if attempt > 0: random.shuffle(unplaced)
            if not unplaced: break
            
            self._place_word(unplaced.pop(0), 0, 0, 'H')
            progress = True
            while progress and unplaced:
                progress = False
                for w in unplaced[:]:
                    best_placement = None
                    max_intersections = -1
                    
                    # Probar todas las intersecciones posibles
                    for pw in self.placed_words:
                        for i, char in enumerate(w):
                            for j, p_char in enumerate(pw['word']):
                                if char == p_char:
                                    if pw['direction'] == 'H':
                                        r, c = pw['row'] - i, pw['col'] + j
                                        if self._can_place(w, r, c, 'V'):
                                            # Contar cuantas letras cruzan
                                            intersections = sum(1 for k in range(len(w)) if self.grid.get((r+k, c)) == w[k])
                                            if intersections > max_intersections:
                                                max_intersections = intersections
                                                best_placement = (w, r, c, 'V')
                                    else:
                                        r, c = pw['row'] + j, pw['col'] - i
                                        if self._can_place(w, r, c, 'H'):
                                            intersections = sum(1 for k in range(len(w)) if self.grid.get((r, c+k)) == w[k])
                                            if intersections > max_intersections:
                                                max_intersections = intersections
                                                best_placement = (w, r, c, 'H')
                    
                    if best_placement:
                        self._place_word(*best_placement)
                        unplaced.remove(w)
                        progress = True
            if len(self.placed_words) > len(best_placed):
                best_placed = list(self.placed_words)
                best_grid = self.render()
        return best_placed, best_grid

class Algo3_CenterHeavy(BaseGridGen):
    """Prefiere colocar las palabras más cerca del centro del tablero para mantenerlo compacto."""
    def generate(self, word_list, attempts=15):
        words = sorted(word_list, key=len, reverse=True)
        best_placed = []
        best_grid = None
        for attempt in range(attempts):
            self.__init__(self.max_size)
            unplaced = words.copy()
            if attempt > 0: random.shuffle(unplaced)
            if not unplaced: break
            
            self._place_word(unplaced.pop(0), 0, 0, 'H')
            progress = True
            while progress and unplaced:
                progress = False
                for w in unplaced[:]:
                    best_placement = None
                    min_distance = 9999
                    
                    for pw in self.placed_words:
                        for i, char in enumerate(w):
                            for j, p_char in enumerate(pw['word']):
                                if char == p_char:
                                    if pw['direction'] == 'H':
                                        r, c = pw['row'] - i, pw['col'] + j
                                        if self._can_place(w, r, c, 'V'):
                                            dist = abs(r + len(w)/2) + abs(c) # Distancia al (0,0) approx
                                            if dist < min_distance:
                                                min_distance = dist
                                                best_placement = (w, r, c, 'V')
                                    else:
                                        r, c = pw['row'] + j, pw['col'] - i
                                        if self._can_place(w, r, c, 'H'):
                                            dist = abs(r) + abs(c + len(w)/2)
                                            if dist < min_distance:
                                                min_distance = dist
                                                best_placement = (w, r, c, 'H')
                    
                    if best_placement:
                        self._place_word(*best_placement)
                        unplaced.remove(w)
                        progress = True
            if len(self.placed_words) > len(best_placed):
                best_placed = list(self.placed_words)
                best_grid = self.render()
        return best_placed, best_grid

def run_experiments():
    algos = [Algo1_Standard(20), Algo2_MaxIntersections(20), Algo3_CenterHeavy(20)]
    names = ["Algo 1: Estandar (El Actual)", "Algo 2: Maximas Intersecciones (Alta Densidad)", "Algo 3: Centrado Compacto"]
    
    with open("results.md", "w") as f:
        f.write("# Resultados del Experimento de Grillas (Tablero Max 20x20)\\n\\n")
        f.write("Diccionario de 120 palabras. Reglas estrictas de crucigrama aplicadas (sin bloques fantasma).\\n\\n")
        
        for name, algo in zip(names, algos):
            start = time.time()
            placed, grid = algo.generate(WORDS, attempts=15)
            elapsed = time.time() - start
            
            f.write(f"## {name}\\n")
            f.write(f"- **Palabras colocadas:** {len(placed)}\\n")
            f.write(f"- **Tiempo de ejecucion:** {elapsed:.2f}s\\n")
            f.write("```text\\n")
            f.write(grid + "\\n")
            f.write("```\\n\\n")
            print(f"{name} termino: {len(placed)} palabras.")

if __name__ == '__main__':
    run_experiments()
