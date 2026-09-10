import random
from datetime import date, timedelta
from django.core.management.base import BaseCommand
from api.models.juego import Juego

from api.utils.sudoku import generate_sudoku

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
