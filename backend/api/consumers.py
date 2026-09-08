import json
from channels.generic.websocket import AsyncWebsocketConsumer

class CrucigramaConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_group_name = 'crucigramas_global'

        # Únete al grupo global de crucigramas
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        await self.accept()

    async def disconnect(self, close_code):
        # Salir del grupo
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    # Recibir mensaje desde el WebSocket
    async def receive(self, text_data):
        text_data_json = json.loads(text_data)
        message = text_data_json.get('message', '')

        # Enviar mensaje al grupo de la sala
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',
                'message': f"Echo del servidor: {message}"
            }
        )

    # Recibir mensaje del grupo de la sala
    async def chat_message(self, event):
        message = event['message']

        # Enviar mensaje de vuelta al WebSocket local
        await self.send(text_data=json.dumps({
            'message': message
        }))
