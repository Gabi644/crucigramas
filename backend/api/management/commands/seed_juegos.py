import random
from datetime import date, timedelta
from django.core.management.base import BaseCommand
from api.models.juego import Juego

def is_valid(grid, r, c, k):
    for i in range(9):
        if grid[r][i] == k or grid[i][c] == k:
            return False
    start_r, start_c = r - r % 3, c - c % 3
    for i in range(3):
        for j in range(3):
            if grid[i + start_r][j + start_c] == k:
                return False
    return True

def solve(grid):
    for i in range(9):
        for j in range(9):
            if grid[i][j] == 0:
                nums = list(range(1, 10))
                random.shuffle(nums)
                for k in nums:
                    if is_valid(grid, i, j, k):
                        grid[i][j] = k
                        if solve(grid):
                            return True
                        grid[i][j] = 0
                return False
    return True

def generate_sudoku(remove_count=45):
    grid = [[0 for _ in range(9)] for _ in range(9)]
    solve(grid)
    solution = [row[:] for row in grid]
    
    count = remove_count
    while count > 0:
        r = random.randint(0, 8)
        c = random.randint(0, 8)
        if grid[r][c] != 0:
            grid[r][c] = 0
            count -= 1
            
    return grid, solution

class Command(BaseCommand):
    help = 'Seeds daily Sudokus from Sep 1, 2026 to today'

    def handle(self, *args, **kwargs):
        start_date = date(2026, 9, 1)
        end_date = date.today()
        
        if end_date < start_date:
            end_date = start_date
            
        current_date = start_date
        created = 0
        
        self.stdout.write('Eliminando Sudokus antiguos...')
        Juego.objects.filter(tipo='sudoku', modalidad='diario').delete()
        
        self.stdout.write('Generando Sudokus diarios...')
        while current_date <= end_date:
            initial, solution = generate_sudoku(remove_count=63)
            Juego.objects.create(
                tipo='sudoku',
                modalidad='diario',
                estado='publicado',
                fecha_publicacion=current_date,
                datos={
                    'initial': initial,
                    'solution': solution
                }
            )
            created += 1
            current_date += timedelta(days=1)
            
        self.stdout.write(self.style.SUCCESS(f'Generados {created} sudokus nuevos.'))
