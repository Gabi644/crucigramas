import { useState, useEffect, useCallback } from 'react';
import { Box, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button, Typography, Switch, FormControlLabel, Tooltip, IconButton } from '@mui/material';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VisibilityIcon from '@mui/icons-material/Visibility';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import Cell from './Cell';
import { useAuth } from '../../context/AuthContext';

type CellData = {
  value: number | null;
  initial: boolean;
  notes: Set<number>;
  isError: boolean;
};

interface SudokuBoardProps {
  initialGrid: number[][];
  solutionGrid: number[][];
  savedGrid?: any[][];
  onSaveProgress: (grid: any[][], isSolved: boolean) => void;
  onUseHint: () => void;
}

export default function SudokuBoard({ initialGrid, solutionGrid, savedGrid, onSaveProgress, onUseHint }: SudokuBoardProps) {
  const { user } = useAuth();

  // Inicializar grilla
  const [grid, setGrid] = useState<CellData[][]>([]);
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [isNoteMode, setIsNoteMode] = useState(false);
  const [isSolved, setIsSolved] = useState(false);

  // Estados para Modales
  const [modalClear, setModalClear] = useState(false);
  const [modalReveal, setModalReveal] = useState(false);
  const [modalCheck, setModalCheck] = useState<{ open: boolean, errors: number, success: boolean }>({ open: false, errors: 0, success: false });

  // Cargar grilla inicial o guardada
  useEffect(() => {
    if (!initialGrid || initialGrid.length === 0) return;
    
    if (savedGrid && savedGrid.length > 0) {
      // Restaurar desde guardado
      const restoredGrid: CellData[][] = savedGrid.map(row => 
        row.map((val: any) => ({
          ...val,
          notes: new Set<number>(val.notes || [])
        }))
      );
      setGrid(restoredGrid);
    } else {
      // Iniciar nuevo
      const newGrid: CellData[][] = initialGrid.map(row =>
        row.map(val => ({
          value: val === 0 ? null : val,
          initial: val !== 0,
          notes: new Set<number>(),
          isError: false
        }))
      );
      setGrid(newGrid);
    }
    setIsSolved(false); // Reset al cambiar de juego
    setSelectedCell(null);
  }, [initialGrid, savedGrid]);

  const handleCellClick = (r: number, c: number) => {
    if (isSolved) return;
    setSelectedCell([r, c]);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!selectedCell || isSolved) return;
    const [r, c] = selectedCell;

    // Movimiento con flechas
    if (e.key === 'ArrowUp') setSelectedCell([Math.max(0, r - 1), c]);
    if (e.key === 'ArrowDown') setSelectedCell([Math.min(8, r + 1), c]);
    if (e.key === 'ArrowLeft') setSelectedCell([r, Math.max(0, c - 1)]);
    if (e.key === 'ArrowRight') setSelectedCell([r, Math.min(8, c + 1)]);

    const cell = grid[r][c];
    if (cell.initial) return; // No se puede editar iniciales

    const num = parseInt(e.key);
    if (num >= 1 && num <= 9) {
      setGrid(prev => {
        const next = prev.map(row => [...row]);
        next[r][c] = { ...next[r][c] }; // Clonar la celda

        if (isNoteMode) {
          // Toggle nota
          const newNotes = new Set(next[r][c].notes);
          if (newNotes.has(num)) newNotes.delete(num);
          else newNotes.add(num);
          next[r][c].notes = newNotes;
        } else {
          // Poner respuesta y limpiar notas
          next[r][c].value = num;
          next[r][c].notes = new Set();
          next[r][c].isError = false; // Limpiar error al cambiar
        }
        return next;
      });
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      setGrid(prev => {
        const next = prev.map(row => [...row]);
        next[r][c] = { ...next[r][c] }; // Clonar la celda
        next[r][c].value = null;
        next[r][c].notes = new Set(); // También borrar todas las notas
        next[r][c].isError = false;
        return next;
      });
    }
  }, [selectedCell, isNoteMode, grid, isSolved]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const handleCheck = () => {
    let errors = 0;
    let isComplete = true;
    const newGrid = grid.map(row => row.map(cell => ({ ...cell })));

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (newGrid[r][c].value === null) {
          isComplete = false;
        } else if (newGrid[r][c].value !== solutionGrid[r][c]) {
          errors++;
          newGrid[r][c].isError = true;
        } else {
          newGrid[r][c].isError = false;
        }
      }
    }

    setGrid(newGrid);
    setSelectedCell(null); // Clear selection to properly see errors

    // Helper to serialize grid before saving
    const serialized = newGrid.map(row => row.map(c => ({ ...c, notes: Array.from(c.notes) })));

    if (errors === 0 && isComplete) {
      setIsSolved(true);
      setModalCheck({ open: true, errors: 0, success: true });
      onSaveProgress(serialized, true);
    } else {
      setModalCheck({ open: true, errors, success: false });
      onSaveProgress(serialized, false);
    }
  };

  const handleReveal = () => {
    const newGrid = grid.map((row, r) =>
      row.map((cell, c) => ({
        ...cell,
        value: solutionGrid[r][c],
        notes: new Set<number>(),
        isError: false
      }))
    );
    setGrid(newGrid);
    setIsSolved(true);
    setSelectedCell(null);
    setModalReveal(false);
    onSaveProgress(newGrid.map(row => row.map(c => ({ ...c, notes: [] }))), true);
  };

  const handleClear = () => {
    // Volver al estado inicial
    const newGrid = initialGrid.map(row =>
      row.map(val => ({
        value: val === 0 ? null : val,
        initial: val !== 0,
        notes: new Set<number>(),
        isError: false
      }))
    );
    setGrid(newGrid);
    setIsSolved(false); // Si estaba resuelto, se vuelve a habilitar
    setModalClear(false);
  };

  const handleHint = () => {
    onUseHint();
    // Lógica básica de pista: revelar una celda aleatoria vacía o incorrecta
    const emptyOrWrong = [];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (!grid[r][c].initial && grid[r][c].value !== solutionGrid[r][c]) {
          emptyOrWrong.push([r, c]);
        }
      }
    }
    if (emptyOrWrong.length > 0) {
      const [r, c] = emptyOrWrong[Math.floor(Math.random() * emptyOrWrong.length)];
      setGrid(prev => {
        const next = [...prev.map(row => [...row])];
        next[r][c].value = solutionGrid[r][c];
        next[r][c].notes = new Set();
        next[r][c].isError = false;
        return next;
      });
    }
  };

  if (grid.length === 0) return null;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, mt: 2 }}>

      {/* Contenedor Principal (Relative para anclar los paneles) */}
      <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>

        {/* Panel Izquierdo */}
        <Box
          sx={{
            position: { xs: 'static', md: 'absolute' },
            right: { md: '100%' },
            top: 0,
            bottom: 0,
            display: 'flex',
            flexDirection: { xs: 'row', md: 'column' },
            justifyContent: 'space-between',
            alignItems: { xs: 'center', md: 'flex-end' },
            py: 1,
            pr: { md: 3 },
            mb: { xs: 2, md: 0 }
          }}
        >
          {/* Toggle */}
          <Box>
            <FormControlLabel
              control={<Switch checked={isNoteMode} onChange={(e) => setIsNoteMode(e.target.checked)} disabled={isSolved} color="primary" />}
              label={<Typography variant="body2" sx={{ fontWeight: 500, color: 'text.secondary', whiteSpace: 'nowrap' }}>{isNoteMode ? "Notas" : "Resp."}</Typography>}
              sx={{ m: 0 }}
            />
          </Box>

          {/* Pistas */}
          <Box>
            {user ? (
              <Tooltip title="Revela un número aleatorio por 2 puntos">
                <Button variant="outlined" color="warning" onClick={handleHint} disabled={isSolved || (user.saldo_pistas || 0) < 2} startIcon={<LightbulbIcon />} sx={{ borderRadius: 8, textTransform: 'none', py: 0.5 }}>
                  {user.saldo_pistas || 0} pts
                </Button>
              </Tooltip>
            ) : (
              <Tooltip title="Inicia sesión para usar pistas">
                <Box>
                  <Button variant="outlined" disabled startIcon={<LightbulbIcon />} sx={{ borderRadius: 8, py: 0.5 }}>-- pts</Button>
                </Box>
              </Tooltip>
            )}
          </Box>
        </Box>

        {/* Panel Central: Grilla */}
        <Box sx={{ border: '2px solid #2B547E', display: 'inline-block', backgroundColor: 'white' }}>
          {grid.map((row, r) => (
            <Box key={r} sx={{ display: 'flex' }}>
              {row.map((cell, c) => (
                <Cell
                  key={`${r}-${c}`}
                  row={r}
                  col={c}
                  value={cell.value}
                  notes={cell.notes}
                  isInitial={cell.initial}
                  isSelected={selectedCell?.[0] === r && selectedCell?.[1] === c}
                  isError={cell.isError}
                  onClick={() => handleCellClick(r, c)}
                  onRightClick={() => setIsNoteMode(prev => !prev)}
                />
              ))}
            </Box>
          ))}
        </Box>

        {/* Panel Derecho: Controles Principales y Arcade */}
        <Box
          sx={{
            position: { xs: 'static', md: 'absolute' },
            left: { md: '100%' },
            top: 0,
            bottom: 0,
            display: 'flex',
            flexDirection: { xs: 'row', md: 'column' },
            py: 1,
            pl: { md: 3 },
            mt: { xs: 2, md: 0 },
            justifyContent: 'space-between'
          }}
        >
          {/* Controles de Acción (Top Right) */}
          <Box sx={{ display: 'flex', flexDirection: { xs: 'row', md: 'column' }, gap: 2 }}>
            <Tooltip title="Comprobar">
              <span>
                <IconButton color="primary" onClick={handleCheck} disabled={isSolved} sx={{ border: '1px solid', borderColor: 'primary.main' }}>
                  <CheckCircleIcon />
                </IconButton>
              </span>
            </Tooltip>

            <Tooltip title="Revelar">
              <span>
                <IconButton color="secondary" onClick={() => setModalReveal(true)} disabled={isSolved} sx={{ border: '1px solid', borderColor: 'secondary.main' }}>
                  <VisibilityIcon />
                </IconButton>
              </span>
            </Tooltip>

            <Tooltip title="Limpiar todo el tablero">
              <span>
                <IconButton onClick={() => setModalClear(true)} sx={{ color: '#607d8b', border: '1px solid #607d8b' }}>
                  <RestartAltIcon />
                </IconButton>
              </span>
            </Tooltip>
          </Box>

          {/* Modo Arcade (Bottom Right) */}
          {user && (
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <Tooltip title="Jugar en Modo Arcade">
                <IconButton
                  color="primary"
                  size="large"
                  sx={{
                    border: '2px solid',
                    borderColor: 'primary.main',
                    boxShadow: '0 4px 12px rgba(43, 84, 126, 0.2)',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 8px 24px rgba(43, 84, 126, 0.3)',
                    },
                    transition: 'all 0.2s ease-in-out'
                  }}
                >
                  <SportsEsportsIcon />
                </IconButton>
              </Tooltip>
            </Box>
          )}
        </Box>

      </Box>

      {/* Modales */}
      {/* Modal Clear */}
      <Dialog open={modalClear} onClose={() => setModalClear(false)}>
        <DialogTitle>¿Limpiar Tablero?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Esto borrará todas tus respuestas y notas, volviendo el juego a su estado original. ¿Estás seguro?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setModalClear(false)}>Cancelar</Button>
          <Button onClick={handleClear} color="error" variant="contained">Limpiar</Button>
        </DialogActions>
      </Dialog>

      {/* Modal Reveal */}
      <Dialog open={modalReveal} onClose={() => setModalReveal(false)}>
        <DialogTitle>¿Revelar Respuesta?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Si revelas la respuesta se completará todo el tablero automáticamente y ya no podrás seguir jugando. ¿Deseas continuar?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setModalReveal(false)}>Cancelar</Button>
          <Button onClick={handleReveal} color="warning" variant="contained">Revelar</Button>
        </DialogActions>
      </Dialog>

      {/* Modal Check */}
      <Dialog open={modalCheck.open} onClose={() => setModalCheck({ ...modalCheck, open: false })}>
        <DialogTitle>{modalCheck.success ? '¡Felicidades!' : 'Revisión de Tablero'}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {modalCheck.success
              ? '¡Has resuelto el Sudoku correctamente! Tu progreso ha sido guardado.'
              : modalCheck.errors > 0
                ? `Tienes ${modalCheck.errors} errores. ¡Sigue intentando!`
                : 'Faltan casillas por completar.'}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setModalCheck({ ...modalCheck, open: false })} variant="contained">
            Aceptar
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
}
