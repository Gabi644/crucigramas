from django.urls import path, include
from rest_framework.routers import DefaultRouter
from api.views.juego import JuegoViewSet

router = DefaultRouter()
router.register(r'juegos', JuegoViewSet, basename='juego')

urlpatterns = [
    path('', include(router.urls)),
]
