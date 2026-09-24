import { useState, useEffect, useCallback, useRef } from 'react';
import { Box, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button, Typography, Tooltip, IconButton, Paper } from '@mui/material';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VisibilityIcon from '@mui/icons-material/Visibility';
import UndoIcon from '@mui/icons-material/Undo';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import Cell from './Cell';
import Keyboard from './Keyboard';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

type CellData = {
  value: string | null;
  isError: boolean;
};

interface Clue {
  number: number;
  row: number;
  col: number;
  answer: string;
  clue: string;
  length: number;
}

interface CrucigramaBoardProps {
  initialGrid: any; // backend format: { grid, rows, cols, across, down }
  savedGrid?: any[][];
  onSaveProgress: (grid: any[][], isSolved: boolean) => void;
  onUseHint: (grid: any[][]) => Promise<any[][] | null>;
}

export default function CrucigramaBoard({ initialGrid, savedGrid, onSaveProgress, onUseHint }: CrucigramaBoardProps) {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isArcadeRoute = location.pathname.includes('/arcade');

  const { grid: solutionLayout, rows, cols, across, down } = initialGrid;

  // Build a lookup for cell numbers
  const cellNumbers = new Map<string, number>();
  across.forEach((c: Clue) => cellNumbers.set(`${c.row},${c.col}`, c.number));
  down.forEach((c: Clue) => cellNumbers.set(`${c.row},${c.col}`, c.number));

  const [grid, setGrid] = useState<CellData[][]>([]);
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [direction, setDirection] = useState<'H' | 'V'>('H'); // Horizontal (Across) or Vertical (Down)
  const [isSolved, setIsSolved] = useState(false);
  const [history, setHistory] = useState<CellData[][][]>([]);
  const [modalClear, setModalClear] = useState(false);
  const [modalReveal, setModalReveal] = useState(false);
  const [modalCheck, setModalCheck] = useState<{ open: boolean, errors: number, success: boolean }>({ open: false, errors: 0, success: false });

  // Init grid
  useEffect(() => {
    if (!solutionLayout) return;

    if (savedGrid && savedGrid.length > 0) {
      setGrid(savedGrid);
    } else {
      const newGrid: CellData[][] = [];
      for (let r = 0; r < rows; r++) {
        const rowData = [];
        for (let c = 0; c < cols; c++) {
          rowData.push({ value: null, isError: false });
        }
        newGrid.push(rowData);
      }
      setGrid(newGrid);
    }

    // Auto-select first available white cell
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (solutionLayout[r][c] !== 0) {
          const hasH = across.some((clue: Clue) => r === clue.row && c >= clue.col && c < clue.col + clue.length);
          setSelectedCell([r, c]);
          setDirection(hasH ? 'H' : 'V');
          return;
        }
      }
    }
    setIsSolved(false);
    setHistory([]);
  }, [solutionLayout, savedGrid, rows, cols]);

  const onSaveProgressRef = useRef(onSaveProgress);
  useEffect(() => {
    onSaveProgressRef.current = onSaveProgress;
  }, [onSaveProgress]);

  const isInitialMount = useRef(true);
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (grid.length === 0 || isSolved) return;

    const timer = setTimeout(() => {
      onSaveProgressRef.current(grid, false);
    }, 1000);
    return () => clearTimeout(timer);
  }, [grid, isSolved]);

  const pushHistory = (currentGrid: CellData[][]) => {
    setHistory(prev => [...prev.slice(-49), currentGrid.map(row => row.map(cell => ({ ...cell })))]);
  };

  const handleUndo = useCallback(() => {
    if (isSolved) return;
    setHistory(prev => {
      if (prev.length === 0) return prev;
      const previousGrid = prev[prev.length - 1];
      setGrid(previousGrid.map(row => row.map(cell => ({ ...cell }))));
      return prev.slice(0, -1);
    });
  }, [isSolved]);

  const selectValidCell = (r: number, c: number, preferredDirection?: 'H' | 'V') => {
    const hasH = across.some((clue: Clue) => r === clue.row && c >= clue.col && c < clue.col + clue.length);
    const hasV = down.some((clue: Clue) => c === clue.col && r >= clue.row && r < clue.row + clue.length);

    let newDir = direction;
    if (preferredDirection) {
      if (preferredDirection === 'H' && hasH) newDir = 'H';
      else if (preferredDirection === 'V' && hasV) newDir = 'V';
      else if (hasH) newDir = 'H';
      else if (hasV) newDir = 'V';
    } else {
      if (direction === 'H' && !hasH && hasV) newDir = 'V';
      if (direction === 'V' && !hasV && hasH) newDir = 'H';
    }

    setSelectedCell([r, c]);
    setDirection(newDir);
  };

  const handleCellClick = (r: number, c: number) => {
    if (isSolved || solutionLayout[r][c] === 0) return;
    if (selectedCell && selectedCell[0] === r && selectedCell[1] === c) {
      const hasH = across.some((clue: Clue) => r === clue.row && c >= clue.col && c < clue.col + clue.length);
      const hasV = down.some((clue: Clue) => c === clue.col && r >= clue.row && r < clue.row + clue.length);
      if (hasH && hasV) {
        setDirection(prev => prev === 'H' ? 'V' : 'H');
      }
    } else {
      selectValidCell(r, c);
    }
  };

  const moveSelection = (step: number) => {
    if (!selectedCell) return;
    let [r, c] = selectedCell;
    if (direction === 'H') {
      c += step;
    } else {
      r += step;
    }
    if (r >= 0 && r < rows && c >= 0 && c < cols && solutionLayout[r][c] !== 0) {
      selectValidCell(r, c, direction);
    }
  };

  const handleInput = useCallback((key: string) => {
    if (!selectedCell || isSolved) return;
    const [r, c] = selectedCell;

    if (key === 'ArrowUp') {
      let nr = r - 1;
      while (nr >= 0 && solutionLayout[nr][c] === 0) nr--;
      if (nr >= 0) { selectValidCell(nr, c, 'V'); }
      return;
    }
    if (key === 'ArrowDown') {
      let nr = r + 1;
      while (nr < rows && solutionLayout[nr][c] === 0) nr++;
      if (nr < rows) { selectValidCell(nr, c, 'V'); }
      return;
    }
    if (key === 'ArrowLeft') {
      let nc = c - 1;
      while (nc >= 0 && solutionLayout[r][nc] === 0) nc--;
      if (nc >= 0) { selectValidCell(r, nc, 'H'); }
      return;
    }
    if (key === 'ArrowRight') {
      let nc = c + 1;
      while (nc < cols && solutionLayout[r][nc] === 0) nc++;
      if (nc < cols) { selectValidCell(r, nc, 'H'); }
      return;
    }

    if (key === 'Backspace' || key === 'Delete') {
      pushHistory(grid);
      setGrid(prev => {
        const next = prev.map(row => [...row]);
        next[r][c] = { ...next[r][c], value: null, isError: false };
        return next;
      });
      moveSelection(-1);
      return;
    }

    // Aceptar solo letras
    if (/^[a-zA-ZñÑ]$/.test(key)) {
      pushHistory(grid);
      setGrid(prev => {
        const next = prev.map(row => [...row]);
        next[r][c] = { ...next[r][c], value: key.toUpperCase(), isError: false };
        return next;
      });
      moveSelection(1);
    }
  }, [selectedCell, isSolved, direction, grid, rows, cols, solutionLayout]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      handleUndo();
      return;
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key) && selectedCell && !isSolved) {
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

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (solutionLayout[r][c] !== 0) {
          if (!newGrid[r][c].value) {
            isComplete = false;
          } else if (newGrid[r][c].value?.toUpperCase() !== solutionLayout[r][c].toUpperCase()) {
            errors++;
            // No marcamos la celda específica con error a petición del usuario
          }
        }
      }
    }

    setGrid(newGrid);

    if (errors === 0 && isComplete) {
      setIsSolved(true);
      setModalCheck({ open: true, errors: 0, success: true });
      onSaveProgress(newGrid, true);
      setTimeout(() => refreshUser(), 500);
    } else {
      setModalCheck({ open: true, errors, success: false });
      onSaveProgress(newGrid, false);
    }
  };

  const handleClear = () => {
    pushHistory(grid);
    const newGrid = grid.map(row => row.map(() => ({ value: null, isError: false })));
    setGrid(newGrid);
    setIsSolved(false);
    setModalClear(false);
  };

  const handleReveal = () => {
    const newGrid = grid.map((row, r) =>
      row.map((cell, c) => ({
        ...cell,
        value: solutionLayout[r][c] !== 0 ? solutionLayout[r][c].toUpperCase() : null,
        isError: false
      }))
    );
    setGrid(newGrid);
    setIsSolved(true);
    setSelectedCell(null);
    setModalReveal(false);
    onSaveProgress(newGrid, true);
  };

  const handleHint = async () => {
    if (!user || (user.saldo_pistas || 0) < 2) return;
    const newGridData = await onUseHint(grid);

    if (newGridData) {
      pushHistory(grid);
      setGrid(newGridData);
      refreshUser();
    }
  };

  if (grid.length === 0) return null;

  const isGridFull = grid.every((row, r) =>
    row.every((cell, c) => solutionLayout[r][c] === 0 || cell.value !== null)
  );

  // Determine which cells are highlighted for the active word
  const highlightedCells = new Set<string>();
  let activeClue: Clue | null = null;

  if (selectedCell) {
    const [r, c] = selectedCell;
    const clues = direction === 'H' ? across : down;

    // Find the clue that covers this cell
    for (const clue of clues) {
      const isH = direction === 'H';
      if (isH && r === clue.row && c >= clue.col && c < clue.col + clue.length) {
        activeClue = clue;
        for (let i = 0; i < clue.length; i++) highlightedCells.add(`${clue.row},${clue.col + i}`);
        break;
      }
      if (!isH && c === clue.col && r >= clue.row && r < clue.row + clue.length) {
        activeClue = clue;
        for (let i = 0; i < clue.length; i++) highlightedCells.add(`${clue.row + i},${clue.col}`);
        break;
      }
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, mt: 0 }}>

      {/* Active Clue Bar */}
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1, minHeight: '24px', width: '100%', maxWidth: 500 }}>
        {activeClue ? (
          <Paper elevation={2} sx={{ p: 0.5, px: 3, width: '100%', bgcolor: '#e3f2fd', display: 'flex', gap: 2, alignItems: 'center', borderRadius: 2, border: '1px solid #90caf9' }}>
            <Typography variant="h6" color="primary.dark" sx={{ fontWeight: 'bold', minWidth: '50px' }}>
              {activeClue.number}{direction === 'H' ? 'H' : 'V'}
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 500, fontSize: '1rem', color: '#0d47a1' }}>
              {activeClue.clue}
            </Typography>
          </Paper>
        ) : (
          <Box sx={{ minHeight: '64px' }} />
        )}
      </Box>

      {/* Board & Actions */}
      <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'center', flexDirection: { xs: 'column', md: 'row' }, alignItems: 'center', gap: { xs: 2, md: 4 } }}>

        {/* Panel Izquierdo: Pistas */}
        <Box
          sx={{
            position: { xs: 'static', md: 'absolute' },
            right: { md: '100%' },
            top: 0,
            bottom: 0,
            display: 'flex',
            flexDirection: { xs: 'row', md: 'column' },
            justifyContent: { xs: 'flex-start', md: 'flex-end' },
            alignItems: { xs: 'center', md: 'flex-end' },
            py: { xs: 1, md: 1 },
            pr: { md: 3 },
            mb: { xs: 2, md: 0 },
            width: { xs: '100%', md: 'auto' }
          }}
        >
          {user ? (
            <Tooltip title="Revela una letra por 2 puntos">
              <Button variant="outlined" color="warning" onClick={handleHint} disabled={isSolved || (user.saldo_pistas || 0) < 2} startIcon={<LightbulbIcon />} sx={{ borderRadius: 8, textTransform: 'none', py: 0.5 }}>
                {user.saldo_pistas || 0} pts
              </Button>
            </Tooltip>
          ) : (
            <Button variant="outlined" disabled startIcon={<LightbulbIcon />} sx={{ borderRadius: 8, py: 0.5 }}>-- pts</Button>
          )}
        </Box>

        {/* Panel Central: Grilla */}
        <Box sx={{ overflowX: 'auto', maxWidth: '100vw' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', border: '2px solid #000', backgroundColor: '#000', gap: '1px' }}>
            {grid.map((row, r) => (
              <Box key={r} sx={{ display: 'flex', gap: '1px' }}>
                {row.map((cell, c) => (
                  <Cell
                    key={`${r}-${c}`}
                    row={r}
                    col={c}
                    isBlack={solutionLayout[r][c] === 0}
                    value={cell.value}
                    number={cellNumbers.get(`${r},${c}`)}
                    isSelected={selectedCell?.[0] === r && selectedCell?.[1] === c}
                    isWordSelected={highlightedCells.has(`${r},${c}`)}
                    isError={cell.isError}
                    onClick={() => handleCellClick(r, c)}
                  />
                ))}
              </Box>
            ))}
          </Box>
        </Box>

        {/* Panel Derecho: Controles */}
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
          <Box sx={{ display: 'flex', flexDirection: { xs: 'row', md: 'column' }, gap: 2 }}>
            <Tooltip title={!isGridFull ? "Completa todas las casillas" : "Comprobar crucigrama"}>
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
          <Box sx={{ display: 'flex', flexDirection: { xs: 'row', md: 'column' }, gap: 2, alignItems: 'center' }}>
            <Tooltip title="Limpiar todo">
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
                  <IconButton onClick={() => navigate(isArcadeRoute ? '/crucigramas' : '/crucigramas/arcade')} sx={{ color: '#e91e63', border: '1px solid #e91e63' }}>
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

      {/* Teclado Mobile */}
      <Keyboard onKeyPress={handleInput} />

      {/* Clues Section */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 4, mt: 1, width: '100%', maxWidth: 900 }}>
        <Box sx={{ flex: 1 }}>
          <Paper elevation={0} sx={{ p: 2, bgcolor: '#f8f9fa', borderRadius: 2, height: '100%' }}>
            <Typography variant="h6" color="primary.dark" sx={{ mb: 2, fontWeight: 'bold' }}>Horizontales</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {across.map((clue: Clue) => (
                <Box
                  key={`A${clue.number}`}
                  sx={{
                    display: 'flex',
                    gap: 1,
                    bgcolor: activeClue === clue ? '#e3f2fd' : 'transparent',
                    p: 0.5,
                    borderRadius: 1,
                    cursor: 'pointer'
                  }}
                  onClick={() => {
                    setSelectedCell([clue.row, clue.col]);
                    setDirection('H');
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 'bold', minWidth: '24px' }}>{clue.number}.</Typography>
                  <Typography variant="body2">{clue.clue}</Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Box>
        <Box sx={{ flex: 1 }}>
          <Paper elevation={0} sx={{ p: 2, bgcolor: '#f8f9fa', borderRadius: 2, height: '100%' }}>
            <Typography variant="h6" color="primary.dark" sx={{ mb: 2, fontWeight: 'bold' }}>Verticales</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {down.map((clue: Clue) => (
                <Box
                  key={`D${clue.number}`}
                  sx={{
                    display: 'flex',
                    gap: 1,
                    bgcolor: activeClue === clue ? '#e3f2fd' : 'transparent',
                    p: 0.5,
                    borderRadius: 1,
                    cursor: 'pointer'
                  }}
                  onClick={() => {
                    setSelectedCell([clue.row, clue.col]);
                    setDirection('V');
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 'bold', minWidth: '24px' }}>{clue.number}.</Typography>
                  <Typography variant="body2">{clue.clue}</Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Box>
      </Box>

      {/* Modals */}
      <Dialog open={modalClear} onClose={() => setModalClear(false)} disableScrollLock>
        <DialogTitle>¿Limpiar Tablero?</DialogTitle>
        <DialogContent><DialogContentText>Esto borrará todas tus respuestas. ¿Estás seguro?</DialogContentText></DialogContent>
        <DialogActions>
          <Button onClick={() => setModalClear(false)}>Cancelar</Button>
          <Button onClick={handleClear} color="error" variant="contained">Limpiar</Button>
        </DialogActions>
      </Dialog>
      <Dialog open={modalReveal} onClose={() => setModalReveal(false)} disableScrollLock>
        <DialogTitle>¿Revelar Respuesta?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Si revelas la respuesta se completará todo el crucigrama automáticamente y ya no podrás seguir jugando. ¿Deseas continuar?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setModalReveal(false)}>Cancelar</Button>
          <Button onClick={handleReveal} color="warning" variant="contained">Revelar</Button>
        </DialogActions>
      </Dialog>
      <Dialog open={modalCheck.open} onClose={() => setModalCheck({ ...modalCheck, open: false })} disableScrollLock>
        <DialogTitle>{modalCheck.success ? '¡Felicidades!' : 'Revisión de Tablero'}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {modalCheck.success ? '¡Has resuelto el Crucigrama correctamente! Tu progreso ha sido guardado y ganaste puntos.'
              : modalCheck.errors > 0 ? `Tienes ${modalCheck.errors} letras incorrectas. ¡Sigue intentando!` : 'Faltan casillas por completar.'}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setModalCheck({ ...modalCheck, open: false })} variant="contained">Aceptar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
