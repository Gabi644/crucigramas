import { Typography, Box } from '@mui/material';
import GameLayout from '../../components/GameLayout';

export default function Autodefinidos() {
  return (
    <GameLayout title="Autodefinidos Diarios">
      {(selectedDate) => (
        <Box sx={{ width: '100%', height: { xs: 300, md: 500 }, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'rgba(0,0,0,0.02)', border: '2px dashed #ccc', borderRadius: 2 }}>
          <Typography color="text.secondary" variant="h6">
            Tablero de Autodefinido (Próximamente) - Fecha: {selectedDate.toLocaleDateString()}
          </Typography>
        </Box>
      )}
    </GameLayout>
  );
}
