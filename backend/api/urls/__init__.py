from django.urls import path, include
from api.views.system import HealthCheckView, GenerateDailyGamesCronView
from . import juego, partida, sugerencia, auth

urlpatterns = [
    path('health/', HealthCheckView.as_view(), name='health-check'),
    path('cron/generate-daily-games/', GenerateDailyGamesCronView.as_view(), name='cron-generate-daily-games'),
    path('', include(juego.urlpatterns)),
    path('', include(partida.urlpatterns)),
    path('', include(sugerencia.urlpatterns)),
    path('', include(auth.urlpatterns)),
]
