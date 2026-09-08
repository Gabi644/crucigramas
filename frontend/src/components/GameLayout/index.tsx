import React, { useState } from 'react';
import { Box, Container, Button, Typography, Tooltip, IconButton } from '@mui/material';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import DaySelector from '../DaySelector';
import AdPlaceholder from '../AdPlaceholder';
import { useAuth } from '../../context/AuthContext';

interface GameLayoutProps {
  title: string;
  children: (selectedDate: Date) => React.ReactNode;
}

export default function GameLayout({ title, children }: GameLayoutProps) {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 64px)', position: 'relative' }}>

      <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', width: '100%', px: { xs: 2, lg: 8, xl: 12 }, py: 2 }}>

        {/* Ad Izquierdo */}
        <Box sx={{ flex: 1, display: { xs: 'none', lg: 'flex' }, justifyContent: 'flex-start' }}>
          <AdPlaceholder position="left" />
        </Box>

        {/* Contenido Principal */}
        <Box sx={{ flex: { xs: 1, lg: '0 1 auto' }, width: '100%', maxWidth: 800, mx: 'auto', display: 'flex', flexDirection: 'column' }}>

          {/* Selector de Días: Arriba en pantallas grandes, agrupado en chicas */}
          <Box
            sx={{
              position: { xs: 'static', lg: 'absolute' },
              top: { lg: 32 },
              left: { lg: 0 },
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              zIndex: 10
            }}
          >
            <DaySelector selectedDate={selectedDate} onSelectDate={setSelectedDate} />
          </Box>

          {/* Aquí va el tablero del juego */}
          <Box sx={{ width: '100%', mb: 2, display: 'flex', justifyContent: 'center', mt: { xs: 8 } }}>
            {children(selectedDate)}
          </Box>
        </Box>

        {/* Ad Derecho */}
        <Box sx={{ flex: 1, display: { xs: 'none', lg: 'flex' }, justifyContent: 'flex-end' }}>
          <AdPlaceholder position="right" />
        </Box>

      </Box>
    </Box>
  );
}
