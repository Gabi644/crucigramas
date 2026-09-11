import { useState, useEffect } from 'react';
import { Typography, Box, CircularProgress, Button, Dialog, DialogTitle, DialogContent, List, ListItem, ListItemText, ListItemButton, Chip, Tooltip } from '@mui/material';
import GameLayout from '../../components/GameLayout';
import { SudokuBoard } from '../../components/Sudoku';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function Arcade() {
  const [juego, setJuego] = useState<any>(null);
  const [partidaId, setPartidaId] = useState<number | null>(null);
  const [savedGrid, setSavedGrid] = useState<any[][] | null>(null);
  const [loading, setLoading] = useState(false);
  const [limitReached, setLimitReached] = useState(false);
  const [limitMessage, setLimitMessage] = useState("");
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
      const res = await api.post(`/api/partidas/`, payload);
      setPartidaId(res.data.id);
    } catch (error) {
      console.error("Error al crear partida en blanco", error);
    }
  };

  const fetchArcadeGame = async () => {
    if (!user) return;
    setLoading(true);
    
    try {
      const res = await api.get(`/api/juegos/arcade/`);
      const data = res.data;
      
      setJuego(data);
      setPartidaId(null);
      setSavedGrid(null);
      setLimitReached(false);
      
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
      const res = await api.get(`/api/juegos/${juegoId}/`);
      setJuego(res.data);
      
      const pRes = await api.get(`/api/partidas/${partida_id}/`);
      setPartidaId(pRes.data.id);
      setSavedGrid(pRes.data.estado_actual?.grid || null);
    } catch (error) {
      console.error("Error cargando partida incompleta", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchIncompletas = async () => {
    try {
      const res = await api.get('/api/partidas/incompletas_arcade/');
      const data = res.data;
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

  // Al cargar por primera vez
  useEffect(() => {
    const initArcade = async () => {
      if (!user) return;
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
      await api.patch(`/api/partidas/${partidaId}/`, payload);
    } catch (error) {
      console.error("Error guardando progreso", error);
    }
  };

  const handleUseHint = async (currentGrid: any[][]) => {
    if (!user || !juego || !partidaId) return null;
    try {
      await api.patch(`/api/partidas/${partidaId}/`, {
        estado_actual: { grid: currentGrid },
        estado_partida: 'en_progreso'
      });
      const hintRes = await api.post(`/api/partidas/${partidaId}/usar_pista/`);
      return hintRes.data.grid;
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
        <Tooltip title={limitReached ? limitMessage : "Empezar un nuevo juego Arcade"} arrow>
          <span>
            <Button variant="contained" size="small" color="secondary" onClick={fetchArcadeGame} disabled={limitReached || loading} sx={{ borderRadius: 8, fontWeight: 'bold' }}>
              Nuevo Juego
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
