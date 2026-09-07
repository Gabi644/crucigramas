from django.db import models

class Juego(models.Model):
    TIPO_CHOICES = [
        ('sudoku', 'Sudoku'),
        ('crucigrama', 'Crucigrama'),
        ('autodefinido', 'Autodefinido'),
        ('especial', 'Especial'),
    ]
    MODALIDAD_CHOICES = [
        ('diario', 'Diario'),
        ('arcade', 'Arcade'),
    ]
    ESTADO_CHOICES = [
        ('reserva', 'Reserva'),
        ('publicado', 'Publicado'),
    ]

    tipo = models.CharField(max_length=20, choices=TIPO_CHOICES)
    modalidad = models.CharField(max_length=10, choices=MODALIDAD_CHOICES)
    estado = models.CharField(max_length=10, choices=ESTADO_CHOICES, default='reserva')
    fecha_publicacion = models.DateField(blank=True, null=True)
    datos = models.JSONField(default=dict)

    def __str__(self):
        return f'{self.tipo} - {self.modalidad}'
