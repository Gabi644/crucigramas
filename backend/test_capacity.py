import random

words = [
    "PERRO", "GATO", "CASA", "ARBOL", "MESA", "SILLA", "COMPUTADORA",
    "RATON", "TECLADO", "PANTALLA", "CABLE", "LUZ", "SOL", "LUNA",
    "ESTRELLA", "CIELO", "NUBE", "LLUVIA", "VIENTO", "NIEVE", "FRIO",
    "CALOR", "VERANO", "INVIERNO", "PRIMAVERA", "OTONO", "HOJA", "FLOR",
    "TIERRA", "AGUA", "FUEGO", "AIRE", "MAR", "RIO", "LAGO", "OCEANO",
    "MONTONA", "VALLE", "BOSQUE", "DESIERTO", "ARENA", "PIEDRA", "ROCA",
    "ORO", "PLATA", "COBRE", "HIERRO", "ACERO", "MADERA", "CRISTAL",
    "VIDRIO", "PLASTICO", "PAPEL", "CARTON", "LIBRO", "REVISTA", "DIARIO",
    "CARTA", "SOBRE", "SELLO", "FIRMA", "NOMBRE", "APELLIDO", "EDAD",
    "ALTURA", "PESO", "COLOR", "FORMA", "TAMAÑO", "CIRCULO", "CUADRADO",
    "TRIANGULO", "RECTANGULO", "LINEA", "PUNTO", "NUMERO", "LETRA", "PALABRA",
    "FRASE", "ORACION", "TEXTO", "CUENTO", "NOVELA", "POESIA", "CANCION",
    "MUSICA", "SONIDO", "RUIDO", "SILENCIO", "VOZ", "CANTO", "GRITO",
    "LLANTO", "RISA", "SONRISA", "ALEGRIA", "TRISTEZA", "ENOJO", "MIEDO"
]

class GridGen:
    def __init__(self):
        pass

    def generate(self, word_list, target_total=56, max_size=20):
        # Sort by length descending for better interlocking chances
        words = sorted(word_list, key=lambda x: len(x), reverse=True)
        if not words: return None
            
        best_placed = []
        for attempt in range(20):
            self.grid = {}
            self.placed_words = []
            self.min_row = self.max_row = self.min_col = self.max_col = 0
            
            unplaced = words.copy()
            if attempt > 0:
                random.shuffle(unplaced)
            
            first = unplaced.pop(0)
            self._place_word(first, 0, 0, 'H')
            
            progress = True
            while progress and unplaced:
                progress = False
                for w in unplaced[:]:
                    if self._try_place(w, max_size):
                        unplaced.remove(w)
                        progress = True
                        if len(self.placed_words) >= target_total:
                            break
                if len(self.placed_words) >= target_total:
                    break
                    
            if len(self.placed_words) > len(best_placed):
                best_placed = list(self.placed_words)
                if len(best_placed) >= target_total:
                    break
        return best_placed

    def _try_place(self, palabra, max_size):
        random.shuffle(self.placed_words)
        for pw in self.placed_words:
            for i, char in enumerate(palabra):
                for j, p_char in enumerate(pw['word']):
                    if char == p_char:
                        if pw['direction'] == 'H':
                            r = pw['row'] - i
                            c = pw['col'] + j
                            if self._can_place(palabra, r, c, 'V', max_size):
                                self._place_word(palabra, r, c, 'V')
                                return True
                        else:
                            r = pw['row'] + j
                            c = pw['col'] - i
                            if self._can_place(palabra, r, c, 'H', max_size):
                                self._place_word(palabra, r, c, 'H')
                                return True
        return False

    def _can_place(self, word, row, col, direction, max_size):
        new_min_row = min(self.min_row, row) if self.placed_words else row
        new_min_col = min(self.min_col, col) if self.placed_words else col
        
        if direction == 'H':
            new_max_row = max(self.max_row, row) if self.placed_words else row
            new_max_col = max(self.max_col, col + len(word) - 1) if self.placed_words else col + len(word) - 1
        else:
            new_max_row = max(self.max_row, row + len(word) - 1) if self.placed_words else row + len(word) - 1
            new_max_col = max(self.max_col, col) if self.placed_words else col
            
        if new_max_row - new_min_row + 1 > max_size: return False
        if new_max_col - new_min_col + 1 > max_size: return False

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

gen = GridGen()
for size in [16, 20, 25]:
    res = gen.generate(words, target_total=56, max_size=size)
    print(f"Max size {size}: placed {len(res)} words.")
