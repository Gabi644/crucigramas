import { useState, useEffect } from 'react';
import { Typography, Box, CircularProgress, Button, Dialog, DialogTitle, DialogContent, List, ListItem, ListItemText, ListItemButton, Chip, Tooltip } from '@mui/material';
import GameLayout from '../../components/GameLayout';
import { SudokuBoard } from '../../components/Sudoku';
import { getJuegoArcade, getJuegoById } from '../../services/juegos';
import { getPartidaById, getIncompletasArcade, crearPartida, actualizarPartida, usarPista } from '../../services/partidas';
import { useAuth } from '../../context/AuthContext';

export default function Arcade() {
  const [juego, setJuego] = useState<any>(null);
  const [partidaId, setPartidaId] = useState<number | null>(null);
  const [savedGrid, setSavedGrid] = useState<any[][] | null>(null);
  const [loading, setLoading] = useState(false);
  const [limitReached, setLimitReached] = useState(false);
  const [limitMessage, setLimitMessage] = useState("");
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const { user } = useAuth();

  // Dialog de Continuar
  const [dialogOpen, setDialogOpen] = useState(false);
  const [incompletas, setIncompletas] = useState<any[]>([]);
  const [hasIncomplete, setHasIncomplete] = useState(false);

  const createBlankPartida = async (juegoId: number, grid: any[][]) => {
    try {
      const payload = {
        juego: juegoId,
        estado_actual: { grid },
        estado_partida: 'en_progreso'
      };
      const resData = await crearPartida(payload);
      setPartidaId(resData.id);
    } catch (error) {
      console.error("Error al crear partida en blanco", error);
    }
  };

  const fetchArcadeGame = async () => {
    if (!user) return;
    setLoading(true);
    
    try {
      const data = await getJuegoArcade();
      
      setJuego(data);
      setPartidaId(null);
      setSavedGrid(null);
      
      if (data.time_remaining !== undefined && data.time_remaining > 0) {
        setLimitReached(true);
        setLimitMessage("Debes esperar para generar otro juego.");
        setTimeRemaining(data.time_remaining);
        localStorage.setItem('sudoku_arcade_cooldown', (Date.now() + data.time_remaining * 1000).toString());
      } else {
        setLimitReached(false);
        setTimeRemaining(null);
        localStorage.removeItem('sudoku_arcade_cooldown');
      }
      
      // Creamos una partida vacía silenciosamente para marcarlo como 'jugado/en progreso'
      // Así si piden nuevo juego, este ya cuenta como jugado.
      // Pero para crearlo, necesitamos la grilla inicial en el formato de celdas.
      const initialCells = data.datos.initial.map((row: number[]) =>
        row.map(val => ({
          value: val === 0 ? null : val,
          initial: val !== 0,
          notes: [],
          isError: false
        }))
      );
      await createBlankPartida(data.id, initialCells);
      
    } catch (error: any) {
      if (error.response?.data?.limit_reached) {
        setLimitReached(true);
        setLimitMessage(error.response?.data?.detail || "Se ha alcanzado el límite de juegos.");
        if (error.response?.data?.time_remaining !== undefined) {
          setTimeRemaining(error.response.data.time_remaining);
          localStorage.setItem('sudoku_arcade_cooldown', (Date.now() + error.response.data.time_remaining * 1000).toString());
        }
      } else {
        console.error("Error fetching arcade game", error);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadPartidaIncompleta = async (juegoId: number, partida_id: number) => {
    setDialogOpen(false);
    setLoading(true);
    try {
      const juegoData = await getJuegoById(juegoId);
      setJuego(juegoData);
      
      const pData = await getPartidaById(partida_id);
      setPartidaId(pData.id);
      setSavedGrid(pData.estado_actual?.grid || null);
    } catch (error) {
      console.error("Error cargando partida incompleta", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchIncompletas = async () => {
    try {
      const data = await getIncompletasArcade();
      const filtradas = juego ? data.filter((p: any) => p.juego_id !== juego.id) : data;
      setIncompletas(filtradas);
      setHasIncomplete(filtradas.length > 0);
      return data;
    } catch (error) {
      console.error("Error fetching incompletas", error);
      return [];
    }
  };

  const openContinuar = async () => {
    await fetchIncompletas();
    setDialogOpen(true);
  };

  useEffect(() => {
    if (juego) {
      fetchIncompletas();
    }
  }, [juego]);

  useEffect(() => {
    if (timeRemaining !== null && timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => (prev !== null && prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(timer);
    } else if (timeRemaining === 0) {
      setLimitReached(false);
      setTimeRemaining(null);
      localStorage.removeItem('sudoku_arcade_cooldown');
    }
  }, [timeRemaining]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
  };

  // Al cargar por primera vez
  useEffect(() => {
    const initArcade = async () => {
      if (!user) return;
      
      // Restaurar timer local
      const savedCooldown = localStorage.getItem('sudoku_arcade_cooldown');
      if (savedCooldown) {
        const remaining = Math.floor((parseInt(savedCooldown) - Date.now()) / 1000);
        if (remaining > 0) {
          setTimeRemaining(remaining);
          setLimitReached(true);
          setLimitMessage("Debes esperar para generar otro juego.");
        } else {
          localStorage.removeItem('sudoku_arcade_cooldown');
        }
      }

      const inc = await fetchIncompletas();
      if (inc && inc.length > 0) {
        await loadPartidaIncompleta(inc[0].juego_id, inc[0].id);
      } else {
        await fetchArcadeGame();
      }
    };
    initArcade();
  }, [user?.username]);

  const handleSaveProgress = async (grid: any[][], isSolved: boolean) => {
    if (!user || !juego || !partidaId) return;
    try {
      const payload = {
        juego: juego.id,
        estado_actual: { grid },
        estado_partida: isSolved ? 'terminado' : 'en_progreso'
      };
      await actualizarPartida(partidaId, payload);
    } catch (error) {
      console.error("Error guardando progreso", error);
    }
  };

  const handleUseHint = async (currentGrid: any[][]) => {
    if (!user || !juego || !partidaId) return null;
    try {
      await actualizarPartida(partidaId, {
        estado_actual: { grid: currentGrid },
        estado_partida: 'en_progreso'
      });
      const hintGrid = await usarPista(partidaId);
      return hintGrid;
    } catch (error) {
      console.error("Error al usar pista", error);
      return null;
    }
  };

  const arcadeHeader = (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, width: '100%', py: 1 }}>
      <Typography variant="h5" color="primary.dark" sx={{ fontWeight: 'bold' }}>
        {juego ? `Arcade #${juego.id}` : 'Modo Arcade'}
      </Typography>
      <Box sx={{ display: 'flex', gap: 2 }}>
        <Button variant="outlined" size="small" onClick={openContinuar} disabled={!hasIncomplete} sx={{ borderRadius: 8, fontWeight: 'bold' }}>
          Continuar
        </Button>
        <Tooltip title={limitReached && !timeRemaining ? limitMessage : "Empezar un nuevo juego Arcade"} arrow>
          <span>
            <Button variant="contained" size="small" color="secondary" onClick={fetchArcadeGame} disabled={limitReached || loading} sx={{ borderRadius: 8, fontWeight: 'bold' }}>
              Nuevo Juego {timeRemaining !== null && timeRemaining > 0 ? `(${formatTime(timeRemaining)})` : ''}
            </Button>
          </span>
        </Tooltip>
      </Box>
    </Box>
  );

  return (
    <GameLayout isArcade={true} arcadeHeader={arcadeHeader}>
      {() => {
        if (!user) {
          return (
            <Typography variant="h6" color="text.secondary" sx={{ my: 4 }}>
              Debes iniciar sesión para jugar al Modo Arcade.
            </Typography>
          );
        }

        if (loading) {
          return <CircularProgress sx={{ my: 10 }} />;
        }

        if (limitReached && !juego) {
          return (
            <Typography variant="h6" color="error" sx={{ my: 4 }}>
              {limitMessage}
            </Typography>
          );
        }

        if (!juego) {
          return (
            <Typography variant="h6" color="text.secondary" sx={{ my: 4 }}>
              Cargando juego...
            </Typography>
          );
        }

        return (
          <>
            <SudokuBoard
              key={juego.id + "-" + (partidaId || 'new')}
              initialGrid={juego.datos.initial}
              solutionGrid={juego.datos.solution}
              savedGrid={savedGrid || undefined}
              onSaveProgress={handleSaveProgress}
              onUseHint={handleUseHint}
            />

            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
              <DialogTitle>Juegos Incompletos</DialogTitle>
              <DialogContent>
                {incompletas.length === 0 ? (
                  <Typography sx={{ my: 2 }}>No tienes juegos arcade incompletos.</Typography>
                ) : (
                  <List>
                    {incompletas.map(p => (
                      <ListItem key={p.id} disablePadding>
                        <ListItemButton onClick={() => loadPartidaIncompleta(p.juego_id, p.id)}>
                          <ListItemText 
                            primary={`Arcade #${p.juego_id}`} 
                            secondary={new Date(p.fecha_inicio).toLocaleDateString()} 
                          />
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Chip size="small" label={`${p.faltantes} vacías`} color="warning" />
                            {p.errores > 0 && <Chip size="small" label={`${p.errores} errores`} color="error" />}
                          </Box>
                        </ListItemButton>
                      </ListItem>
                    ))}
                  </List>
                )}
              </DialogContent>
            </Dialog>
          </>
        );
      }}
    </GameLayout>
  );
}
