import hmac
import logging
from datetime import date

from django.conf import settings
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from api.models.juego import Juego
from api.tasks import generate_daily_games

logger = logging.getLogger(__name__)


class HealthCheckView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        return Response({'status': 'ok'}, status=status.HTTP_200_OK)


class GenerateDailyGamesCronView(APIView):
    """
    Endpoint protegido por CRON_SECRET para disparar la generación de juegos diarios
    desde un cron externo (ej. GitHub Actions) sin necesidad de Celery Worker/Beat.
    """
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        expected_secret = getattr(settings, 'CRON_SECRET', '') or ''
        if not expected_secret:
            logger.error('CRON_SECRET no está configurado en el servidor.')
            return Response(
                {'detail': 'CRON_SECRET no configurado en el servidor.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        auth_header = request.headers.get('Authorization', '')
        provided_secret = ''
        if auth_header.startswith('Bearer '):
            provided_secret = auth_header[len('Bearer '):].strip()
        else:
            provided_secret = request.headers.get('X-Cron-Secret', '').strip()

        if not provided_secret or not hmac.compare_digest(provided_secret, expected_secret):
            return Response(
                {'detail': 'Credenciales de cron inválidas.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        generate_daily_games()

        today = date.today()
        created = {
            'date': today.isoformat(),
            'sudoku': Juego.objects.filter(
                tipo='sudoku', modalidad='diario', fecha_publicacion=today
            ).exists(),
            'crucigrama': Juego.objects.filter(
                tipo='crucigrama', modalidad='diario', fecha_publicacion=today
            ).exists(),
        }
        return Response({'status': 'ok', 'games': created}, status=status.HTTP_200_OK)
