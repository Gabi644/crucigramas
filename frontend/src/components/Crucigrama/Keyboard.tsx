import React from 'react';
import { Box, Button } from '@mui/material';
import BackspaceIcon from '@mui/icons-material/Backspace';

interface KeyboardProps {
  onKeyPress: (key: string) => void;
}

const ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M']
];

export default function Keyboard({ onKeyPress }: KeyboardProps) {
  return (
    <Box
      sx={{
        display: { xs: 'flex', md: 'none' }, // Only visible on mobile
        flexDirection: 'column',
        alignItems: 'center',
        gap: 0.5,
        width: '100%',
        maxWidth: 500,
        mt: 2,
        userSelect: 'none'
      }}
    >
      {ROWS.map((row, i) => (
        <Box key={i} sx={{ display: 'flex', justifyContent: 'center', gap: 0.5, width: '100%' }}>
          {row.map((key) => (
            <Button
              key={key}
              onClick={(e) => {
                e.preventDefault();
                onKeyPress(key);
              }}
              variant="contained"
              sx={{
                flex: 1,
                minWidth: '28px',
                height: '42px',
                p: 0,
                fontSize: '1rem',
                fontWeight: 'bold',
                backgroundColor: '#e0e0e0',
                color: '#333',
                '&:hover': { backgroundColor: '#d5d5d5' },
                '&:active': { backgroundColor: '#bbdefb' },
                boxShadow: '0 2px 0 rgba(0,0,0,0.2)'
              }}
            >
              {key}
            </Button>
          ))}
          {/* Add backspace button to the last row */}
          {i === ROWS.length - 1 && (
            <Button
              onClick={(e) => {
                e.preventDefault();
                onKeyPress('Backspace');
              }}
              variant="contained"
              sx={{
                flex: 1.5,
                minWidth: '40px',
                height: '42px',
                p: 0,
                backgroundColor: '#9e9e9e',
                color: '#fff',
                '&:hover': { backgroundColor: '#757575' },
                '&:active': { backgroundColor: '#616161' },
                boxShadow: '0 2px 0 rgba(0,0,0,0.2)'
              }}
            >
              <BackspaceIcon fontSize="small" />
            </Button>
          )}
        </Box>
      ))}
    </Box>
  );
}
