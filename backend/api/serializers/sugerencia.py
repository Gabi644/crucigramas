from rest_framework import serializers
from api.models.sugerencia import Sugerencia

class SugerenciaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sugerencia
        fields = '__all__'
        read_only_fields = ['usuario']
