from django.db import models
from .usuario import Usuario
from .juego import Juego

class Partida(models.Model):
    ESTADO_PARTIDA_CHOICES = [
        ('en_progreso', 'En Progreso'),
        ('terminado', 'Terminado'),
    ]

    usuario = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='partidas')
    juego = models.ForeignKey(Juego, on_delete=models.CASCADE, related_name='partidas')
    estado_actual = models.JSONField(default=dict)
    pistas_utilizadas = models.JSONField(default=list)
    estado_partida = models.CharField(max_length=20, choices=ESTADO_PARTIDA_CHOICES, default='en_progreso')
    valoracion_ia = models.IntegerField(blank=True, null=True)
    fecha_inicio = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Partida de {self.usuario.username} - {self.juego.tipo}'
