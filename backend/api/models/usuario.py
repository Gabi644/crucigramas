from django.db import models
from django.contrib.auth.models import AbstractUser

class Usuario(AbstractUser):
    id_google = models.CharField(max_length=255, blank=True, null=True)
    avatar = models.ImageField(upload_to='profiles/', blank=True, null=True)
    saldo_pistas = models.IntegerField(default=0)

    def __str__(self):
        return self.username
