from django.db import models
from .usuario import Usuario

class Sugerencia(models.Model):
    ESTADO_CHOICES = [
        ('leido', 'Leído'),
        ('no_leido', 'No Leído'),
    ]

    usuario = models.ForeignKey(Usuario, on_delete=models.CASCADE, null=True, blank=True, related_name='sugerencias')
    texto = models.TextField()
    estado = models.CharField(max_length=10, choices=ESTADO_CHOICES, default='no_leido')
    fecha = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Sugerencia - {self.estado}'
