from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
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
    authentication_classes = []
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
