import { Box, Typography } from '@mui/material';

interface SudokuCellProps {
  row: number;
  col: number;
  value: number | null;
  notes: Set<number>;
  isInitial: boolean;
  isSelected: boolean;
  isError?: boolean;
  onClick: () => void;
  onRightClick?: () => void;
}

export default function SudokuCell({ row, col, value, notes, isInitial, isSelected, isError, onClick, onRightClick }: SudokuCellProps) {
  // Bordes gruesos para separar los cuadrantes 3x3
  const borderRight = col % 3 === 2 && col !== 8 ? '2px solid #2B547E' : '1px solid #ddd';
  const borderBottom = row % 3 === 2 && row !== 8 ? '2px solid #2B547E' : '1px solid #ddd';
  const borderLeft = col === 0 ? '2px solid #2B547E' : 'none';
  const borderTop = row === 0 ? '2px solid #2B547E' : 'none';

  // Bordes exteriores completos si es la última fila/col
  const finalBorderRight = col === 8 ? '2px solid #2B547E' : borderRight;
  const finalBorderBottom = row === 8 ? '2px solid #2B547E' : borderBottom;

  const hasThickBorder = col % 3 === 2 || row % 3 === 2 || col === 0 || row === 0 || col === 8 || row === 8;

  return (
    <Box
      onClick={onClick}
      onContextMenu={(e) => {
        e.preventDefault();
        if (onRightClick) onRightClick();
      }}
      sx={{
        boxSizing: 'border-box',
        width: { xs: 30, sm: 38, md: 45 },
        height: { xs: 30, sm: 38, md: 45 },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRight: finalBorderRight,
        borderBottom: finalBorderBottom,
        borderLeft,
        borderTop,
        backgroundColor: isError ? 'rgba(255, 0, 0, 0.1)' : isSelected ? 'rgba(43, 84, 126, 0.15)' : 'white',
        cursor: isInitial ? 'not-allowed' : 'pointer',
        position: 'relative',
        zIndex: isSelected ? 3 : hasThickBorder ? 2 : 1,
        transition: 'background-color 0.1s',
      }}
    >
      {value !== null && value !== 0 ? (
        <Typography
          variant="h5"
          sx={{
            fontWeight: isInitial ? 500 : 300,
            color: isInitial ? '#4A5568' : isError ? 'error.main' : '#000000',
            fontSize: { xs: '1.1rem', sm: '1.3rem', md: '1.6rem' }
          }}
        >
          {value}
        </Typography>
      ) : (
        // Grid de notas
        <Box sx={{ width: '100%', height: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gridTemplateRows: 'repeat(3, 1fr)', p: 0.2 }}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <Typography
              key={num}
              sx={{
                fontSize: { xs: '7px', sm: '9px', md: '11px' },
                lineHeight: 1,
                color: '#6c7a89',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                visibility: notes.has(num) ? 'visible' : 'hidden'
              }}
            >
              {num}
            </Typography>
          ))}
        </Box>
      )}
    </Box>
  );
}
