import { useState, useEffect, useCallback, useRef } from 'react';
import { Box, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button, Typography, Switch, FormControlLabel, Tooltip, IconButton } from '@mui/material';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VisibilityIcon from '@mui/icons-material/Visibility';
import UndoIcon from '@mui/icons-material/Undo';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import BackspaceIcon from '@mui/icons-material/Backspace';
import Cell from './Cell';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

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
  onUseHint: (grid: any[][]) => Promise<any[][] | null>;
}

export default function SudokuBoard({ initialGrid, solutionGrid, savedGrid, onSaveProgress, onUseHint }: SudokuBoardProps) {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isArcadeRoute = location.pathname.includes('/sudokus/arcade');

  // Inicializar grilla
  const [grid, setGrid] = useState<CellData[][]>([]);
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [isNoteMode, setIsNoteMode] = useState(false);
  const [isSolved, setIsSolved] = useState(false);
  const [history, setHistory] = useState<CellData[][][]>([]);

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
    setHistory([]);
    setIsSolved(false);
  }, [initialGrid, savedGrid]);

  // Mantener referencia actualizada de onSaveProgress
  const onSaveProgressRef = useRef(onSaveProgress);
  useEffect(() => {
    onSaveProgressRef.current = onSaveProgress;
  }, [onSaveProgress]);

  // Auto-guardado de progreso con debounce
  const isInitialMount = useRef(true);
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (grid.length === 0 || isSolved) return;

    const timer = setTimeout(() => {
      const serialized = grid.map(row => row.map(c => ({ ...c, notes: Array.from(c.notes) })));
      onSaveProgressRef.current(serialized, false);
    }, 1000); // 1 segundo de debounce

    return () => clearTimeout(timer);
  }, [grid, isSolved]);

  const pushHistory = (currentGrid: CellData[][]) => {
    setHistory(prev => [...prev.slice(-49), currentGrid.map(row => row.map(cell => ({ ...cell, notes: new Set(cell.notes) })))]);
  };

  const handleUndo = useCallback(() => {
    if (isSolved) return;
    setHistory(prev => {
      if (prev.length === 0) return prev;
      const previousGrid = prev[prev.length - 1];
      setGrid(previousGrid.map(row => row.map(cell => ({ ...cell, notes: new Set(cell.notes) }))));
      return prev.slice(0, -1);
    });
  }, [isSolved]);

  const handleCellClick = (r: number, c: number) => {
    if (isSolved) return;
    setSelectedCell([r, c]);
  };

  const handleInput = useCallback((key: string) => {
    if (!selectedCell || isSolved) return;
    const [r, c] = selectedCell;

    // Movimiento con flechas
    if (key === 'ArrowUp') { setSelectedCell([Math.max(0, r - 1), c]); return; }
    if (key === 'ArrowDown') { setSelectedCell([Math.min(8, r + 1), c]); return; }
    if (key === 'ArrowLeft') { setSelectedCell([r, Math.max(0, c - 1)]); return; }
    if (key === 'ArrowRight') { setSelectedCell([r, Math.min(8, c + 1)]); return; }

    // Toggle modo notas con la barra espaciadora
    if (key === ' ' || key === 'Space') {
      setIsNoteMode(prev => !prev);
      return;
    }

    const cell = grid[r][c];
    if (cell.initial) return; // No se puede editar iniciales

    const num = parseInt(key);
    if (num >= 1 && num <= 9) {
      pushHistory(grid);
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

          // Limpiar el mismo número de las notas en la fila, columna y cuadrante
          for (let i = 0; i < 9; i++) {
            // Fila
            if (i !== c && next[r][i].notes.has(num)) {
              next[r][i] = { ...next[r][i], notes: new Set(next[r][i].notes) };
              next[r][i].notes.delete(num);
            }
            // Columna
            if (i !== r && next[i][c].notes.has(num)) {
              next[i][c] = { ...next[i][c], notes: new Set(next[i][c].notes) };
              next[i][c].notes.delete(num);
            }
          }
          // Cuadrante
          const startR = Math.floor(r / 3) * 3;
          const startC = Math.floor(c / 3) * 3;
          for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
              const rr = startR + i;
              const cc = startC + j;
              if ((rr !== r || cc !== c) && next[rr][cc].notes.has(num)) {
                next[rr][cc] = { ...next[rr][cc], notes: new Set(next[rr][cc].notes) };
                next[rr][cc].notes.delete(num);
              }
            }
          }
        }
        return next;
      });
    } else if (key === 'Backspace' || key === 'Delete') {
      pushHistory(grid);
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

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Ctrl+Z para deshacer
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      handleUndo();
      return;
    }

    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && selectedCell && !isSolved) {
      e.preventDefault();
    }

    handleInput(e.key);
  }, [handleUndo, handleInput, selectedCell, isSolved]);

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
        }
      }
    }

    if (isComplete) {
      for (let i = 0; i < 9; i++) {
        const rowSet = new Set();
        const colSet = new Set();
        for (let j = 0; j < 9; j++) {
          rowSet.add(newGrid[i][j].value);
          colSet.add(newGrid[j][i].value);
        }
        if (rowSet.size !== 9) errors++;
        if (colSet.size !== 9) errors++;
      }
      
      for (let block = 0; block < 9; block++) {
        const blockSet = new Set();
        const startR = Math.floor(block / 3) * 3;
        const startC = (block % 3) * 3;
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            blockSet.add(newGrid[startR + r][startC + c].value);
          }
        }
        if (blockSet.size !== 9) errors++;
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
      // Actualizar puntos del usuario desde el backend
      setTimeout(() => {
        refreshUser();
      }, 500);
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
    pushHistory(grid);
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

  const handleHint = async () => {
    if (!user || (user.saldo_pistas || 0) < 2) return;
    
    const serialized = grid.map(row => row.map(c => ({ ...c, notes: Array.from(c.notes) })));
    const newGridData = await onUseHint(serialized);
    
    if (newGridData) {
      pushHistory(grid);
      const restoredGrid = newGridData.map((row: any) => 
        row.map((val: any) => ({ ...val, notes: new Set(val.notes || []) }))
      );
      setGrid(restoredGrid);
      refreshUser();
    }
  };

  if (grid.length === 0) return null;

  const isGridFull = grid.every(row => row.every(cell => cell.value !== null));

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, mt: 2 }}>

      {/* Contenedor Principal (Relative para anclar los paneles) */}
      <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'center', flexDirection: { xs: 'column', md: 'row' }, alignItems: 'center' }}>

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
            py: { xs: 1, md: 1 },
            pr: { md: 3 },
            mb: { xs: 2, md: 0 },
            width: { xs: '100%', md: 'auto' }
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

        {/* Panel Central: Grilla y Numpad */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
          <Box sx={{ border: '2px solid #2B547E', display: 'flex', flexDirection: 'column', backgroundColor: '#2B547E', gap: '2px' }}>
            {[0, 1, 2].map(blockRow => (
              <Box key={blockRow} sx={{ display: 'flex', gap: '2px' }}>
                {[0, 1, 2].map(blockCol => (
                  <Box key={blockCol} sx={{ display: 'flex', flexDirection: 'column', backgroundColor: '#ddd', gap: '1px' }}>
                    {[0, 1, 2].map(r => (
                      <Box key={r} sx={{ display: 'flex', gap: '1px' }}>
                        {[0, 1, 2].map(c => {
                          const rowIdx = blockRow * 3 + r;
                          const colIdx = blockCol * 3 + c;
                          const cell = grid[rowIdx][colIdx];
                          return (
                            <Cell
                              key={`${rowIdx}-${colIdx}`}
                              row={rowIdx}
                              col={colIdx}
                              value={cell.value}
                              notes={cell.notes}
                              isInitial={cell.initial}
                              isSelected={selectedCell?.[0] === rowIdx && selectedCell?.[1] === colIdx}
                              isError={cell.isError}
                              onClick={() => handleCellClick(rowIdx, colIdx)}
                              onRightClick={() => setIsNoteMode(prev => !prev)}
                            />
                          );
                        })}
                      </Box>
                    ))}
                  </Box>
                ))}
              </Box>
            ))}
          </Box>

          {/* Numpad para móviles */}
          <Box sx={{ display: { xs: 'flex', md: 'none' }, flexWrap: 'wrap', justifyContent: 'center', gap: 1, maxWidth: 350, mt: 1 }}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
              <Button
                key={num}
                variant="outlined"
                onClick={() => handleInput(num.toString())}
                disabled={isSolved || !selectedCell}
                sx={{ width: { xs: 48, sm: 55 }, height: { xs: 48, sm: 55 }, fontSize: { xs: '1.2rem', sm: '1.5rem' }, borderRadius: 2, minWidth: 0, borderColor: 'primary.light' }}
              >
                {num}
              </Button>
            ))}
            <Button
              variant="contained"
              color="secondary"
              onClick={() => handleInput('Backspace')}
              disabled={isSolved || !selectedCell}
              sx={{ width: { xs: 48, sm: 55 }, height: { xs: 48, sm: 55 }, borderRadius: 2, minWidth: 0 }}
            >
              <BackspaceIcon />
            </Button>
          </Box>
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
            py: { xs: 1, md: 1 },
            pl: { md: 3 },
            mt: { xs: 2, md: 0 },
            justifyContent: 'space-between',
            alignItems: { xs: 'center', md: 'flex-start' },
            width: { xs: '100%', md: 'auto' }
          }}
        >
          {/* Controles de Acción (Top Right) */}
          <Box sx={{ display: 'flex', flexDirection: { xs: 'row', md: 'column' }, gap: 2 }}>
            <Tooltip title={!isGridFull ? "Completa todas las casillas" : "Comprobar"}>
              <span>
                <IconButton color="primary" onClick={handleCheck} disabled={isSolved || !isGridFull} sx={{ border: '1px solid', borderColor: (isSolved || !isGridFull) ? 'action.disabled' : 'primary.main' }}>
                  <CheckCircleIcon />
                </IconButton>
              </span>
            </Tooltip>

            <Tooltip title="Revelar">
              <span>
                <IconButton color="secondary" onClick={() => setModalReveal(true)} disabled={isSolved} sx={{ border: '1px solid', borderColor: isSolved ? 'action.disabled' : 'secondary.main' }}>
                  <VisibilityIcon />
                </IconButton>
              </span>
            </Tooltip>
          </Box>

          {/* Botones inferiores (Bottom Right) */}
          <Box sx={{ display: 'flex', flexDirection: { xs: 'row', md: 'column' }, gap: 2, alignItems: 'center' }}>
            <Tooltip title="Limpiar todo el tablero">
              <span>
                <IconButton onClick={() => setModalClear(true)} sx={{ color: '#607d8b', border: '1px solid #607d8b' }}>
                  <RestartAltIcon />
                </IconButton>
              </span>
            </Tooltip>

            <Tooltip title="Deshacer (Undo)">
              <span>
                <IconButton disabled={history.length === 0 || isSolved} onClick={handleUndo} sx={{ color: (history.length === 0 || isSolved) ? 'action.disabled' : '#ff9800', border: '1px solid', borderColor: (history.length === 0 || isSolved) ? 'action.disabled' : '#ff9800' }}>
                  <UndoIcon />
                </IconButton>
              </span>
            </Tooltip>

            {user ? (
              <Tooltip title={isArcadeRoute ? "Modo Diario" : "Modo Arcade"}>
                <span>
                  <IconButton onClick={() => navigate(isArcadeRoute ? '/sudokus' : '/sudokus/arcade')} sx={{ color: '#e91e63', border: '1px solid #e91e63' }}>
                    {isArcadeRoute ? <CalendarMonthIcon /> : <SportsEsportsIcon />}
                  </IconButton>
                </span>
              </Tooltip>
            ) : (
              <Tooltip title="Inicia sesión para jugar en modo Arcade">
                <span>
                  <IconButton disabled sx={{ border: '1px solid', borderColor: 'action.disabled' }}>
                    <SportsEsportsIcon />
                  </IconButton>
                </span>
              </Tooltip>
            )}
          </Box>
        </Box>

      </Box>

      {/* Modales */}
      {/* Modal Clear */}
      <Dialog open={modalClear} onClose={() => setModalClear(false)} disableScrollLock>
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
      <Dialog open={modalReveal} onClose={() => setModalReveal(false)} disableScrollLock>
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
      <Dialog open={modalCheck.open} onClose={() => setModalCheck({ ...modalCheck, open: false })} disableScrollLock>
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
