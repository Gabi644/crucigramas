from celery import shared_task
from django.core.management import call_command
from django.utils import timezone
from datetime import timedelta, date
from api.models.juego import Juego
from api.utils.sudoku import generate_sudoku
from api.utils.crucigrama import GeneradorCrucigrama, CrucigramaGridGenerator
import os
from django.conf import settings
import logging

logger = logging.getLogger(__name__)

@shared_task
def generate_daily_games():
    """
    Generate daily Sudoku and Crucigrama for the NEXT day or today if missing.
    Typically run at 00:01 AM or a few minutes before midnight.
    """
    target_date = date.today()
    logger.info(f"Generating daily games for {target_date}")

    # 1. Sudoku
    if not Juego.objects.filter(tipo='sudoku', modalidad='diario', fecha_publicacion=target_date).exists():
        try:
            initial, solution = generate_sudoku()
            Juego.objects.create(
                tipo='sudoku',
                modalidad='diario',
                estado='publicado',
                fecha_publicacion=target_date,
                datos={
                    'initial': initial,
                    'solution': solution
                }
            )
            logger.info("Daily Sudoku generated successfully.")
        except Exception as e:
            logger.error(f"Failed to generate daily Sudoku: {e}")
    else:
        logger.info("Daily Sudoku already exists.")

    # 2. Crucigrama
    if not Juego.objects.filter(tipo='crucigrama', modalidad='diario', fecha_publicacion=target_date).exists():
        pdf_paths = [
            os.path.join(settings.BASE_DIR, 'entrenamiento', 'ent1.pdf'),
            os.path.join(settings.BASE_DIR, 'entrenamiento', 'ent2.pdf')
        ]
        pdf_paths = [p for p in pdf_paths if os.path.exists(p)]
        
        if not pdf_paths:
            logger.warning("No PDF files found for AI generation. Crucigrama skipped.")
            return

        try:
            generador_ia = GeneradorCrucigrama()
            grid_gen = CrucigramaGridGenerator()
            words_with_clues, _ = generador_ia.generar_diccionario_diario(pdf_paths)
            
            if words_with_clues:
                grid_data = grid_gen.generate(words_with_clues, target_total=64)
                if grid_data:
                    Juego.objects.create(
                        tipo='crucigrama',
                        modalidad='diario',
                        estado='publicado',
                        fecha_publicacion=target_date,
                        datos=grid_data
                    )
                    logger.info("Daily Crucigrama generated successfully.")
                else:
                    logger.error("Failed to layout Crucigrama grid.")
            else:
                logger.error("Failed to generate words from AI.")
        except Exception as e:
            logger.error(f"Failed to generate daily Crucigrama: {e}")
    else:
        logger.info("Daily Crucigrama already exists.")
