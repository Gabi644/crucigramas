import { Box, Button, IconButton, Tooltip, Typography, ToggleButton, ToggleButtonGroup } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import FormatClearIcon from '@mui/icons-material/FormatClear';
import CleaningServicesIcon from '@mui/icons-material/CleaningServices';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useAuth } from '../../context/AuthContext';

interface SudokuControlsProps {
  isNoteMode: boolean;
  onToggleNoteMode: (mode: boolean) => void;
  onCheck: () => void;
  onReveal: () => void;
  onClear: () => void;
  onHint: () => void;
  isSolved: boolean;
}

export default function SudokuControls({ isNoteMode, onToggleNoteMode, onCheck, onReveal, onClear, onHint, isSolved }: SudokuControlsProps) {
  const { user } = useAuth();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, width: '100%', maxWidth: 450, mt: 1.5 }}>
      
      {/* Fila superior de controles */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        
        {/* Toggle Respuesta / Notas */}
        <ToggleButtonGroup
          value={isNoteMode ? 'notes' : 'answer'}
          exclusive
          onChange={(_, val) => { if(val !== null) onToggleNoteMode(val === 'notes'); }}
          size="small"
          disabled={isSolved}
        >
          <ToggleButton value="answer" sx={{ px: 2 }}>
            <FormatClearIcon fontSize="small" sx={{ mr: 1 }} /> Respuesta
          </ToggleButton>
          <ToggleButton value="notes" sx={{ px: 2 }}>
            <EditIcon fontSize="small" sx={{ mr: 1 }} /> Notas
          </ToggleButton>
        </ToggleButtonGroup>

        {/* Pistas (Solo si logueado) */}
        {user ? (
          <Tooltip title="Revela un número aleatorio por 2 puntos">
            <Button
              variant="outlined"
              color="warning"
              onClick={onHint}
              disabled={isSolved || (user.saldo_pistas || 0) < 2}
              startIcon={<LightbulbIcon />}
              sx={{ borderRadius: 8, textTransform: 'none' }}
            >
              {user.saldo_pistas || 0} pts
            </Button>
          </Tooltip>
        ) : (
          <Tooltip title="Inicia sesión para usar pistas">
            <Box>
              <Button variant="outlined" disabled startIcon={<LightbulbIcon />} sx={{ borderRadius: 8 }}>
                -- pts
              </Button>
            </Box>
          </Tooltip>
        )}
      </Box>

      {/* Fila inferior de botones */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={onCheck}
            startIcon={<CheckCircleIcon />}
            disabled={isSolved}
            sx={{ textTransform: 'none' }}
          >
            Comprobar
          </Button>
          <Button 
            variant="outlined" 
            color="secondary" 
            onClick={onReveal}
            startIcon={<VisibilityIcon />}
            disabled={isSolved}
            sx={{ textTransform: 'none' }}
          >
            Revelar
          </Button>
        </Box>

        <Tooltip title="Limpiar todo el tablero">
          <IconButton color="error" onClick={onClear}>
            <CleaningServicesIcon />
          </IconButton>
        </Tooltip>
      </Box>

    </Box>
  );
}
