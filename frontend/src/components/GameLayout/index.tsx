import { useState } from 'react';
import { Box } from '@mui/material';
import DaySelector from '../DaySelector';
import AdPlaceholder from '../AdPlaceholder';

interface GameLayoutProps {
  children: (selectedDate: Date) => React.ReactNode;
  isArcade?: boolean;
  arcadeHeader?: React.ReactNode;
}

export default function GameLayout({ children, isArcade, arcadeHeader }: GameLayoutProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 64px)', position: 'relative' }}>

      <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'flex-start', width: '100%', px: { xs: 2, lg: 8, xl: 12 }, py: 2 }}>

        {/* Ad Izquierdo */}
        <Box sx={{ flex: 1, display: { xs: 'none', lg: 'flex' }, justifyContent: 'flex-start', mt: { lg: 8 } }}>
          <AdPlaceholder position="left" />
        </Box>

        {/* Contenido Principal */}
        <Box sx={{ flex: { xs: 1, lg: '0 1 auto' }, width: '100%', maxWidth: 800, mx: 'auto', display: 'flex', flexDirection: 'column' }}>

          {/* Selector de Días o Header Arcade: Siempre encima del tablero */}
          {isArcade ? (
            <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', mb: 0 }}>
              {arcadeHeader}
            </Box>
          ) : (
            <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', mb: 0 }}>
              <DaySelector selectedDate={selectedDate} onSelectDate={setSelectedDate} />
            </Box>
          )}

          {/* Aquí va el tablero del juego */}
          <Box sx={{ width: '100%', mb: 2, display: 'flex', justifyContent: 'center', mt: { xs: 2, lg: 0 } }}>
            {children(selectedDate)}
          </Box>
        </Box>

        {/* Ad Derecho */}
        <Box sx={{ flex: 1, display: { xs: 'none', lg: 'flex' }, justifyContent: 'flex-end', mt: { lg: 8 } }}>
          <AdPlaceholder position="right" />
        </Box>

      </Box>
    </Box>
  );
}
