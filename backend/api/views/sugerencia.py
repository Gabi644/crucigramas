from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from drf_spectacular.utils import extend_schema, extend_schema_view
from api.models.sugerencia import Sugerencia
from api.serializers.sugerencia import SugerenciaSerializer

@extend_schema_view(
    create=extend_schema(description='Crear una nueva sugerencia.')
)
class SugerenciaViewSet(viewsets.ModelViewSet):
    """
    ViewSet para enviar sugerencias.
    Puede ser público o autenticado.
    """
    queryset = Sugerencia.objects.all()
    serializer_class = SugerenciaSerializer
    
    def get_permissions(self):
        return [AllowAny()]

    def perform_create(self, serializer):
        if self.request.user.is_authenticated:
            serializer.save(usuario=self.request.user)
        else:
            serializer.save()
