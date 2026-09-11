from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from drf_spectacular.utils import extend_schema, extend_schema_view
from api.models.juego import Juego
from api.models.partida import Partida
from api.serializers.juego import JuegoSerializer
from django.core.cache import cache
from datetime import date
from api.utils.sudoku import generate_sudoku

@extend_schema_view(
    list=extend_schema(description='Obtener lista de juegos.'),
    retrieve=extend_schema(description='Obtener detalles de un juego específico.')
)
class JuegoViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet para listar y recuperar juegos.
    El GET es público para pedir el juego diario.
    """
    queryset = Juego.objects.all()
    serializer_class = JuegoSerializer
    permission_classes = [AllowAny]

    @action(detail=False, methods=['get'])
    def diario(self, request):
        tipo = request.query_params.get('tipo')
        fecha = request.query_params.get('fecha')
        if tipo and fecha:
            juego = self.queryset.filter(tipo=tipo, modalidad='diario', fecha_publicacion=fecha).first()
            if juego:
                return Response(self.get_serializer(juego).data)
        return Response({"detail": "Juego no encontrado para esta fecha"}, status=404)

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def arcade(self, request):
        juegos_arcade = self.queryset.filter(tipo='sudoku', modalidad='arcade')
        
        jugados_ids = Partida.objects.filter(usuario=request.user, juego__modalidad='arcade').values_list('juego_id', flat=True)
        no_jugado = juegos_arcade.exclude(id__in=jugados_ids).first()
        
        if no_jugado:
            return Response(self.get_serializer(no_jugado).data)
            
        hoy = date.today()
        creados_hoy = juegos_arcade.filter(fecha_publicacion=hoy).count()
        if creados_hoy >= 40:
            return Response({"detail": "Límite global diario de 40 sudokus arcade alcanzado. ¡Vuelve mañana o juega al modo Diario!", "limit_reached": True}, status=400)
            
        # Check user-specific 30-minute generation limit to prevent CPU exhaustion
        cache_key = f"last_arcade_gen_{request.user.id}"
        if cache.get(cache_key):
            return Response({"detail": "Solo puedes generar un nuevo Sudoku Arcade cada 30 minutos. Por favor, intenta más tarde.", "limit_reached": True}, status=400)
            
        initial, solution = generate_sudoku()
        nuevo_juego = Juego.objects.create(
            tipo='sudoku',
            modalidad='arcade',
            estado='publicado',
            fecha_publicacion=hoy,
            datos={'initial': initial, 'solution': solution}
        )
        # Set cache for 30 minutes (1800 seconds)
        cache.set(cache_key, True, 1800)
        
        return Response(self.get_serializer(nuevo_juego).data)
