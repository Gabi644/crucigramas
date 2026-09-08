from rest_framework import viewsets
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
