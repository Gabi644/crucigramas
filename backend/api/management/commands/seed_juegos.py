import random
from datetime import date, timedelta
from django.core.management.base import BaseCommand
from api.models.juego import Juego
from api.utils.sudoku import generate_sudoku
from api.utils.crucigrama import GeneradorCrucigrama, CrucigramaGridGenerator
import os
from django.conf import settings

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
            initial, solution = generate_sudoku()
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
        
        # Generar Crucigramas
        self.stdout.write('Eliminando Crucigramas antiguos (últimos 3 días)...')
        start_date_cruci = date.today() - timedelta(days=3)
        Juego.objects.filter(tipo='crucigrama', modalidad='diario', fecha_publicacion__gte=start_date_cruci).delete()
        
        self.stdout.write('Generando Crucigramas diarios (esto puede tardar unos minutos)...')
        
        # Rutas de los PDFs de entrenamiento
        pdf_paths = [
            os.path.join(settings.BASE_DIR, 'entrenamiento', 'ent1.pdf'),
            os.path.join(settings.BASE_DIR, 'entrenamiento', 'ent2.pdf')
        ]
        
        # Filtrar solo los que existen
        pdf_paths = [p for p in pdf_paths if os.path.exists(p)]
        
        if not pdf_paths:
            self.stdout.write(self.style.WARNING('No se encontraron PDFs de entrenamiento. Omitiendo crucigramas.'))
        else:
            generador_ia = GeneradorCrucigrama()
            grid_gen = CrucigramaGridGenerator()
            
            curr_date = start_date_cruci
            cruci_created = 0
            while curr_date <= end_date:
                self.stdout.write(f'Generando crucigrama para {curr_date}...')
                try:
                    words_with_clues, token_usage = generador_ia.generar_diccionario_diario(pdf_paths)
                    
                    if words_with_clues:
                        grid_data = grid_gen.generate(words_with_clues, target_total=64)
                        if grid_data:
                            Juego.objects.create(
                                tipo='crucigrama',
                                modalidad='diario',
                                estado='publicado',
                                fecha_publicacion=curr_date,
                                datos=grid_data
                            )
                            cruci_created += 1
                        else:
                            self.stdout.write(self.style.ERROR(f'No se pudo generar la grilla para {curr_date}'))
                except Exception as e:
                    self.stdout.write(self.style.ERROR(f'Error al generar crucigrama: {e}'))
                
                curr_date += timedelta(days=1)
                
            self.stdout.write(self.style.SUCCESS(f'Generados {cruci_created} crucigramas nuevos.'))
