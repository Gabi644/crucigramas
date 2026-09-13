import { useState, useEffect } from 'react';
import { Typography, CircularProgress } from '@mui/material';
import GameLayout from '../../components/GameLayout';
import { SudokuBoard } from '../../components/Sudoku';
import { getJuegoDiario } from '../../services/juegos';
import { getPartidasPorJuego, crearPartida, actualizarPartida, usarPista } from '../../services/partidas';
import { useAuth } from '../../context/AuthContext';

export default function Sudokus() {
  const [juego, setJuego] = useState<any>(null);
  const [partidaId, setPartidaId] = useState<number | null>(null);
  const [savedGrid, setSavedGrid] = useState<any[][] | null>(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchJuego = async (date: Date) => {
    setLoading(true);
    setJuego(null);
    try {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;
      const data = await getJuegoDiario('sudoku', formattedDate);
      setJuego(data);

      if (user && data) {
        const partidasData = await getPartidasPorJuego(data.id);
        if (partidasData && partidasData.length > 0) {
          setPartidaId(partidasData[0].id);
          setSavedGrid(partidasData[0].estado_actual?.grid || null);
        } else {
          setPartidaId(null);
          setSavedGrid(null);
        }
      } else {
        setPartidaId(null);
        setSavedGrid(null);
      }
    } catch (error) {
      console.error("Error fetching game", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProgress = async (grid: any[][], isSolved: boolean) => {
    if (!user || !juego) return;
    try {
      const payload = {
        juego: juego.id,
        estado_actual: { grid },
        estado_partida: isSolved ? 'terminado' : 'en_progreso'
      };
      
      if (partidaId) {
        await actualizarPartida(partidaId, payload);
      } else {
        const resData = await crearPartida(payload);
        setPartidaId(resData.id);
      }
    } catch (error) {
      console.error("Error guardando progreso", error);
    }
  };

  const handleUseHint = async (currentGrid: any[][]) => {
    if (!user || !juego) return null;
    try {
      let currentPartidaId = partidaId;
      if (!currentPartidaId) {
        const payload = {
          juego: juego.id,
          estado_actual: { grid: currentGrid },
          estado_partida: 'en_progreso'
        };
        const resData = await crearPartida(payload);
        currentPartidaId = resData.id;
        setPartidaId(currentPartidaId);
      } else {
        await actualizarPartida(currentPartidaId, {
          estado_actual: { grid: currentGrid },
          estado_partida: 'en_progreso'
        });
      }
      const hintGrid = await usarPista(currentPartidaId as number);
      return hintGrid;
    } catch (error) {
      console.error("Error al usar pista", error);
      return null;
    }
  };

  return (
    <GameLayout>
      {(selectedDate) => {
        // Cargar juego cuando cambie la fecha o el estado de sesión
        useEffect(() => {
          fetchJuego(selectedDate);
        }, [selectedDate, user?.username]);

        if (loading) {
          return <CircularProgress sx={{ my: 10 }} />;
        }

        if (!juego) {
          return (
            <Typography variant="h6" color="text.secondary" sx={{ my: 4 }}>
              No hay juego disponible para la fecha {selectedDate.toLocaleDateString()}.
            </Typography>
          );
        }

        return (
          <SudokuBoard
            key={juego.id} // Forza re-render al cambiar de juego
            initialGrid={juego.datos.initial}
            solutionGrid={juego.datos.solution}
            savedGrid={savedGrid || undefined}
            onSaveProgress={handleSaveProgress}
            onUseHint={handleUseHint}
          />
        );
      }}
    </GameLayout>
  );
}
