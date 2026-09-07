from django.urls import path, include
from rest_framework.routers import DefaultRouter
from api.views.partida import PartidaViewSet

router = DefaultRouter()
router.register(r'partidas', PartidaViewSet, basename='partida')

urlpatterns = [
    path('', include(router.urls)),
]
