import { useState } from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

interface DaySelectorProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

export default function DaySelector({ selectedDate, onSelectDate }: DaySelectorProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Normalizar a medianoche

  const minDate = new Date('2026-08-30T00:00:00');
  minDate.setHours(0, 0, 0, 0);

  // Generar -2, -1, 0, 1, 2 días respecto al día seleccionado
  const days = [-2, -1, 0, 1, 2].map((offset) => {
    const d = new Date(selectedDate);
    d.setDate(selectedDate.getDate() + offset);
    return {
      date: d,
      isFuture: d > today, // Si la fecha es mayor que "hoy", está bloqueada
      isToday: d.getTime() === today.getTime(), // Es exactamente el día de hoy
      isCenter: offset === 0, // Es la carta seleccionada y en el centro
      isPast: d < (minDate.getTime() + 2 * 24 * 60 * 60 * 1000), // Si la fecha es menor que el 1 de sept, está bloqueada
    };
  });

  const handlePrev = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    const leftMostNew = new Date(newDate);
    leftMostNew.setDate(leftMostNew.getDate() - 2);
    if (leftMostNew >= minDate) {
      onSelectDate(newDate);
    }
  };

  const handleNext = () => {
    if (selectedDate.getTime() < today.getTime()) {
      const newDate = new Date(selectedDate);
      newDate.setDate(newDate.getDate() + 1);
      onSelectDate(newDate);
    }
  };

  // Deshabilitar botón prev si la carta más izquierda ya es 1 sept (o antes)
  const leftMostDate = new Date(selectedDate);
  leftMostDate.setDate(selectedDate.getDate() - 2);
  const canGoPrev = leftMostDate.getTime() > minDate.getTime();

  // Deshabilitar botón next si estamos en hoy
  const canGoNext = selectedDate.getTime() < today.getTime();

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3, mt: 1, px: 2 }}>

      <IconButton onClick={handlePrev} disabled={!canGoPrev} sx={{ mr: { xs: 1, sm: 2 } }}>
        <ChevronLeftIcon />
      </IconButton>

      <Box sx={{ display: 'flex', gap: { xs: 1, sm: 2 } }}>
        {days.map((day, idx) => (
          <Box
            key={idx}
            onClick={() => {
              if (!day.isFuture && !day.isPast) {
                onSelectDate(day.date);
              }
            }}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              width: { xs: 55, sm: 80, md: 90 },
              height: { xs: 60, sm: 80, md: 80 },
              borderRadius: 2,
              cursor: day.isFuture || day.isPast ? 'not-allowed' : 'pointer',
              backgroundColor: day.isCenter ? 'primary.main' : day.isFuture || day.isPast ? 'rgba(0,0,0,0.04)' : 'white',
              color: day.isCenter ? 'white' : day.isFuture || day.isPast ? 'text.disabled' : 'text.primary',
              boxShadow: day.isFuture || day.isPast ? 'none' : '0 2px 8px rgba(0,0,0,0.1)',
              border: day.isFuture || day.isPast ? '1px dashed #ccc' : 'none',
              transition: 'transform 0.2s',
              '&:hover': {
                transform: day.isFuture || day.isPast ? 'none' : 'translateY(-3px)',
              }
            }}
          >
            {(day.isFuture || day.isPast) ? (
              <LockIcon fontSize="small" sx={{ mb: 0.5, color: 'text.disabled' }} />
            ) : (
              <Typography variant="caption" sx={{ textTransform: 'capitalize', fontWeight: day.isCenter ? 600 : 400 }}>
                {day.date.toLocaleDateString('es-ES', { weekday: 'short' })}
              </Typography>
            )}
            <Typography variant="body2" sx={{ fontWeight: day.isCenter ? 700 : 500 }}>
              {day.date.getDate()} {day.date.toLocaleDateString('es-ES', { month: 'short' })}
            </Typography>
          </Box>
        ))}
      </Box>

      <IconButton onClick={handleNext} disabled={!canGoNext} sx={{ ml: { xs: 1, sm: 2 } }}>
        <ChevronRightIcon />
      </IconButton>

    </Box>
  );
}
