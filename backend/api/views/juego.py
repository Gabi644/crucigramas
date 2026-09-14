from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from drf_spectacular.utils import extend_schema, extend_schema_view
from api.models.juego import Juego
from api.models.partida import Partida
from api.serializers.juego import JuegoSerializer
from django.core.cache import cache
from datetime import date
from api.utils.sudoku import generate_sudoku
from api.utils.crucigrama import CrucigramaGridGenerator, GeneradorCrucigrama
import os
import time
from django.conf import settings

@extend_schema_view(
    list=extend_schema(description='Obtener lista de juegos.'),
    retrieve=extend_schema(description='Obtener detalles de un juego específico.')
)
class JuegoViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet para listar y recuperar juegos.
    El GET es público para pedir el juego diario.
    """
    queryset = Juego.objects.all()
    serializer_class = JuegoSerializer
    permission_classes = [AllowAny]

    @action(detail=False, methods=['get'])
    def diario(self, request):
        tipo = request.query_params.get('tipo')
        fecha = request.query_params.get('fecha')
        if tipo and fecha:
            juego = self.queryset.filter(tipo=tipo, modalidad='diario', fecha_publicacion=fecha).first()
            if juego:
                return Response(self.get_serializer(juego).data)
        return Response({"detail": "Juego no encontrado para esta fecha"}, status=404)

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def arcade(self, request):
        tipo = request.query_params.get('tipo', 'sudoku')
        
        limit_time = 3600 if tipo == 'crucigrama' else 1800
        cache_key = f"last_arcade_gen_cruci_{request.user.id}" if tipo == 'crucigrama' else f"last_arcade_gen_{request.user.id}"
        
        time_remaining = 0
        cached_val = cache.get(cache_key)
        if cached_val:
            try:
                elapsed = time.time() - float(cached_val)
                time_remaining = max(0, int(limit_time - elapsed))
            except (ValueError, TypeError):
                time_remaining = limit_time
        
        juegos_arcade = self.queryset.filter(tipo=tipo, modalidad='arcade')
        
        jugados_ids = Partida.objects.filter(usuario=request.user, juego__modalidad='arcade').values_list('juego_id', flat=True)
        no_jugado = juegos_arcade.exclude(id__in=jugados_ids).first()
        
        if no_jugado:
            res_data = self.get_serializer(no_jugado).data
            res_data['time_remaining'] = time_remaining
            return Response(res_data)
            
        hoy = date.today()
        creados_hoy_usuario = Partida.objects.filter(usuario=request.user, juego__tipo=tipo, juego__modalidad='arcade', fecha_inicio__date=hoy).count()
        
        if tipo == 'crucigrama':
            if creados_hoy_usuario >= 5:
                return Response({"detail": "Límite diario de 5 crucigramas arcade alcanzado.", "limit_reached": True}, status=400)
                
            if time_remaining > 0:
                return Response({"detail": "Solo puedes generar un nuevo Crucigrama Arcade cada 1 hora. Por favor, intenta más tarde.", "limit_reached": True, "time_remaining": time_remaining}, status=400)
                
            # Generar crucigrama
            csv_path = os.path.join(settings.BASE_DIR, 'entrenamiento', 'ent.csv')
            
            if not os.path.exists(csv_path):
                return Response({"detail": "Falta el archivo ent.csv para generar el crucigrama."}, status=500)
            
            try:
                gen_ia = GeneradorCrucigrama()
                words, _ = gen_ia.generar_diccionario_diario(csv_path, is_arcade=True)
                grid_gen = CrucigramaGridGenerator()
                grid_data = grid_gen.generate(words, target_total=64)
                
                if not grid_data:
                    return Response({"detail": "No se pudo generar el crucigrama."}, status=500)
                    
                nuevo_juego = Juego.objects.create(
                    tipo='crucigrama',
                    modalidad='arcade',
                    estado='publicado',
                    fecha_publicacion=hoy,
                    datos=grid_data
                )
                cache.set(cache_key, time.time(), 3600) # 1 hour
            except Exception as e:
                return Response({"detail": f"Error al generar crucigrama: {str(e)}"}, status=500)
                
        else: # sudoku
            if creados_hoy_usuario >= 40:
                return Response({"detail": "Límite global diario de 40 sudokus arcade alcanzado.", "limit_reached": True}, status=400)
                
            if time_remaining > 0:
                return Response({"detail": "Solo puedes generar un nuevo Sudoku Arcade cada 30 minutos.", "limit_reached": True, "time_remaining": time_remaining}, status=400)
                
            initial, solution = generate_sudoku()
            nuevo_juego = Juego.objects.create(
                tipo='sudoku',
                modalidad='arcade',
                estado='publicado',
                fecha_publicacion=hoy,
                datos={'initial': initial, 'solution': solution}
            )
            cache.set(cache_key, time.time(), 1800)
        
        res_data = self.get_serializer(nuevo_juego).data
        res_data['time_remaining'] = limit_time
        return Response(res_data)
