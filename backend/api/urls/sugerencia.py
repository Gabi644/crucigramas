from django.urls import path, include
from rest_framework.routers import DefaultRouter
from api.views.sugerencia import SugerenciaViewSet

router = DefaultRouter()
router.register(r'sugerencias', SugerenciaViewSet, basename='sugerencia')

urlpatterns = [
    path('', include(router.urls)),
]
