import { Box, Typography } from '@mui/material';

interface CellProps {
  row: number;
  col: number;
  isBlack: boolean;
  value: string | null;
  number?: number;
  isSelected: boolean;
  isWordSelected: boolean;
  isError: boolean;
  onClick: () => void;
}

export default function Cell({ isBlack, value, number, isSelected, isWordSelected, isError, onClick }: CellProps) {
  if (isBlack) {
    return (
      <Box sx={{
        width: { xs: 20, sm: 25, md: 35 },
        height: { xs: 20, sm: 25, md: 35 },
        backgroundColor: '#000',
        border: '1px solid #333'
      }} />
    );
  }

  let bgColor = '#fff';
  if (isSelected) {
    bgColor = '#bbdefb'; // Active cell
  } else if (isWordSelected) {
    bgColor = '#e3f2fd'; // Active word
  } else if (isError) {
    bgColor = '#ffcdd2';
  }

  return (
    <Box
      onClick={onClick}
      sx={{
        width: { xs: 20, sm: 25, md: 35 },
        height: { xs: 20, sm: 25, md: 35 },
        backgroundColor: bgColor,
        border: '1px solid #999',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        cursor: 'pointer',
        '&:hover': {
          backgroundColor: isSelected ? '#bbdefb' : '#f5f5f5'
        }
      }}
    >
      {number && (
        <Typography sx={{
          position: 'absolute',
          top: 0,
          left: 1,
          fontSize: { xs: '0.4rem', sm: '0.5rem', md: '0.6rem' },
          color: '#333',
          lineHeight: 1
        }}>
          {number}
        </Typography>
      )}
      
      {value && (
        <Typography sx={{
          fontSize: { xs: '0.8rem', sm: '1rem', md: '1.2rem' },
          fontWeight: 'bold',
          color: isError ? 'error.main' : '#000'
        }}>
          {value.toUpperCase()}
        </Typography>
      )}
    </Box>
  );
}
