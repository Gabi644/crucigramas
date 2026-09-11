from rest_framework import serializers
from dj_rest_auth.serializers import UserDetailsSerializer

class CustomUserDetailsSerializer(UserDetailsSerializer):
    avatar = serializers.ImageField(read_only=True)
    saldo_pistas = serializers.IntegerField(read_only=True)

    class Meta(UserDetailsSerializer.Meta):
        fields = ('pk', 'username', 'email', 'first_name', 'last_name', 'avatar', 'saldo_pistas')
