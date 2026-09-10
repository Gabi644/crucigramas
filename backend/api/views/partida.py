from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from drf_spectacular.utils import extend_schema, extend_schema_view
from api.models.partida import Partida
from api.serializers.partida import PartidaSerializer

@extend_schema_view(
    create=extend_schema(description='Iniciar una nueva partida.'),
    list=extend_schema(description='Listar las partidas del usuario autenticado.'),
    update=extend_schema(description='Actualizar el estado de una partida.'),
    partial_update=extend_schema(description='Actualizar parcialmente una partida.')
)
class PartidaViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestionar partidas.
    Solo accesible para usuarios autenticados.
    """
    serializer_class = PartidaSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Partida.objects.filter(usuario=self.request.user)
        juego_id = self.request.query_params.get('juego')
        if juego_id:
            queryset = queryset.filter(juego_id=juego_id)
        return queryset
    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)

    @action(detail=False, methods=['get'])
    def incompletas_arcade(self, request):
        partidas = self.get_queryset().filter(juego__modalidad='arcade', estado_partida='en_progreso').select_related('juego').order_by('-fecha_inicio')
        resultados = []
        vistos = set()
        for p in partidas:
            if p.juego.id in vistos:
                continue
            vistos.add(p.juego.id)
            grid = p.estado_actual.get('grid', [])
            solution = p.juego.datos.get('solution', [])
            missing = 0
            errors = 0
            if grid and solution:
                for r in range(9):
                    for c in range(9):
                        try:
                            val = grid[r][c].get('value')
                            if val is None:
                                missing += 1
                            elif val != solution[r][c]:
                                errors += 1
                        except (IndexError, AttributeError):
                            pass
            resultados.append({
                'id': p.id,
                'juego_id': p.juego.id,
                'faltantes': missing,
                'errores': errors,
                'fecha_inicio': p.fecha_inicio
            })
        # Ordenamos de más reciente a más antigua
        resultados.sort(key=lambda x: x['fecha_inicio'], reverse=True)
        return Response(resultados)
