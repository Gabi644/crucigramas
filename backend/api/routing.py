from django.urls import path
from . import consumers

websocket_urlpatterns = [
    path('ws/crucigramas/', consumers.CrucigramaConsumer.as_asgi()),
]
