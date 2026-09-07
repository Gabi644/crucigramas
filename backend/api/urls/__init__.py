from django.urls import path, include
from . import juego, partida, sugerencia

urlpatterns = [
    path('', include(juego.urlpatterns)),
    path('', include(partida.urlpatterns)),
    path('', include(sugerencia.urlpatterns)),
]
