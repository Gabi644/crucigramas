from rest_framework import serializers
from api.models.partida import Partida

class PartidaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Partida
        fields = '__all__'
        read_only_fields = ['usuario']
