from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from drf_spectacular.utils import extend_schema, extend_schema_view
from api.models.juego import Juego
from api.serializers.juego import JuegoSerializer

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
    
    def get_permissions(self):
        return [AllowAny()]
