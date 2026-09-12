from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from drf_spectacular.utils import extend_schema, extend_schema_view
from api.models.partida import Partida
from api.serializers.partida import PartidaSerializer

@extend_schema_view(
    create=extend_schema(description='Iniciar una nueva partida.'),
    list=extend_schema(description='Listar las partidas del usuario autenticado.'),
    update=extend_schema(description='Actualizar el estado de una partida.'),
    partial_update=extend_schema(description='Actualizar parcialmente una partida.')
)
class PartidaViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestionar partidas.
    Solo accesible para usuarios autenticados.
    """
    serializer_class = PartidaSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Partida.objects.filter(usuario=self.request.user)
        juego_id = self.request.query_params.get('juego')
        if juego_id:
            queryset = queryset.filter(juego_id=juego_id)
        return queryset
    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)

    def perform_update(self, serializer):
        instance = self.get_object()
        viejo_estado = instance.estado_partida
        
        nuevo_estado = serializer.validated_data.get('estado_partida', viejo_estado)
        
        if viejo_estado == 'en_progreso' and nuevo_estado == 'terminado':
            grid = serializer.validated_data.get('estado_actual', {}).get('grid')
            if not grid:
                grid = instance.estado_actual.get('grid', [])
                
            es_valido = False
            
            if instance.juego.tipo == 'sudoku':
                solution = instance.juego.datos.get('solution')
                if solution and grid:
                    es_valido = True
                    for i in range(9):
                        row_set = set()
                        col_set = set()
                        for j in range(9):
                            try:
                                row_set.add(grid[i][j].get('value'))
                                col_set.add(grid[j][i].get('value'))
                            except (IndexError, AttributeError, TypeError):
                                pass
                        if len(row_set) != 9 or len(col_set) != 9 or None in row_set or None in col_set:
                            es_valido = False
                            break
                                
                    initial = instance.juego.datos.get('initial')
                    if es_valido and initial:
                        for i in range(9):
                            for j in range(9):
                                try:
                                    if initial[i][j] != 0 and grid[i][j].get('value') != initial[i][j]:
                                        es_valido = False
                                        break
                                except (IndexError, AttributeError, TypeError):
                                    es_valido = False
                                    break
                            if not es_valido:
                                break
                                
                    if es_valido:
                        for block in range(9):
                            block_set = set()
                            start_r = (block // 3) * 3
                            start_c = (block % 3) * 3
                            for r in range(3):
                                for c in range(3):
                                    try:
                                        block_set.add(grid[start_r + r][start_c + c].get('value'))
                                    except (IndexError, AttributeError, TypeError):
                                        pass
                            if len(block_set) != 9 or None in block_set:
                                es_valido = False
                                break
            elif instance.juego.tipo == 'crucigrama':
                solution_grid = instance.juego.datos.get('grid')
                if solution_grid and grid:
                    es_valido = True
                    rows = len(solution_grid)
                    cols = len(solution_grid[0]) if rows > 0 else 0
                    
                    for r in range(rows):
                        for c in range(cols):
                            correct_val = solution_grid[r][c]
                            if correct_val != 0: # 0 means black square
                                try:
                                    user_val = grid[r][c].get('value')
                                    if not user_val or str(user_val).upper() != str(correct_val).upper():
                                        es_valido = False
                                        break
                                except (IndexError, AttributeError, TypeError):
                                    es_valido = False
                                    break
                        if not es_valido:
                            break

            if es_valido:
                usuario = self.request.user
                usuario.saldo_pistas += 5
                usuario.save()
            else:
                serializer.validated_data['estado_partida'] = 'en_progreso'
                
        serializer.save()

    @action(detail=True, methods=['post'])
    def usar_pista(self, request, pk=None):
        import random
        partida = self.get_object()
        usuario = request.user
        
        if usuario.saldo_pistas < 2:
            return Response({'detail': 'No tienes suficientes puntos para una pista.'}, status=400)
            
        # Tomar la grilla del request, o usar la guardada si no la envían
        grid = request.data.get('grid') or partida.estado_actual.get('grid')
        if not grid:
            return Response({'detail': 'No hay estado actual para usar pista.'}, status=400)
            
        empty_or_wrong = []
        
        if partida.juego.tipo == 'sudoku':
            solution = partida.juego.datos.get('solution')
            if not solution:
                return Response({'detail': 'El juego no tiene solución.'}, status=400)
                
            for r in range(9):
                for c in range(9):
                    try:
                        val = grid[r][c].get('value')
                        if val != solution[r][c] and not grid[r][c].get('initial'):
                            empty_or_wrong.append((r, c, solution[r][c]))
                    except (IndexError, AttributeError, TypeError):
                        pass
        elif partida.juego.tipo == 'crucigrama':
            solution_grid = partida.juego.datos.get('grid')
            if not solution_grid:
                return Response({'detail': 'El juego no tiene solución.'}, status=400)
                
            rows = len(solution_grid)
            cols = len(solution_grid[0]) if rows > 0 else 0
            for r in range(rows):
                for c in range(cols):
                    correct_val = solution_grid[r][c]
                    if correct_val != 0:
                        try:
                            val = grid[r][c].get('value')
                            if not val or str(val).upper() != str(correct_val).upper():
                                empty_or_wrong.append((r, c, correct_val))
                        except (IndexError, AttributeError, TypeError):
                            pass
                            
        if not empty_or_wrong:
            return Response({'detail': 'No hay casillas disponibles para dar pista.'}, status=400)
            
        r, c, correct_val = random.choice(empty_or_wrong)
        grid[r][c]['value'] = correct_val
        grid[r][c]['notes'] = []
        grid[r][c]['isError'] = False
        
        partida.estado_actual['grid'] = grid
        partida.save()
        
        usuario.saldo_pistas -= 2
        usuario.save()
        
        return Response({'grid': grid, 'saldo_pistas': usuario.saldo_pistas, 'r': r, 'c': c})

    @action(detail=False, methods=['get'])
    def incompletas_arcade(self, request):
        tipo = request.query_params.get('tipo', 'sudoku')
        partidas = self.get_queryset().filter(juego__tipo=tipo, juego__modalidad='arcade', estado_partida='en_progreso').select_related('juego').order_by('-fecha_inicio')
        resultados = []
        vistos = set()
        for p in partidas:
            if p.juego.id in vistos:
                continue
            vistos.add(p.juego.id)
            grid = p.estado_actual.get('grid', [])
            solution = p.juego.datos.get('solution', [])
            missing = 0
            errors = 0
            if grid and solution:
                for r in range(9):
                    for c in range(9):
                        try:
                            val = grid[r][c].get('value')
                            if val is None:
                                missing += 1
                            elif val != solution[r][c]:
                                errors += 1
                        except (IndexError, AttributeError):
                            pass
            resultados.append({
                'id': p.id,
                'juego_id': p.juego.id,
                'faltantes': missing,
                'errores': errors,
                'fecha_inicio': p.fecha_inicio
            })
        # Ordenamos de más reciente a más antigua
        resultados.sort(key=lambda x: x['fecha_inicio'], reverse=True)
        return Response(resultados)
