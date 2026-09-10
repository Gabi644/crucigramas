import { Box, Typography } from '@mui/material';

interface AdPlaceholderProps {
  position: 'left' | 'right';
}

export default function AdPlaceholder({ position }: AdPlaceholderProps) {
  return (
    <Box
      sx={{
        width: 160,
        height: 600, // Formato Skyscraper de AdSense
        backgroundColor: 'rgba(0, 0, 0, 0.03)',
        border: '2px dashed #ccc',
        borderRadius: 2,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'text.secondary',
        textAlign: 'center',
        p: 2,
      }}
    >
      <Typography variant="body2" sx={{ fontWeight: "bold" }}>
        Espacio Publicitario
      </Typography>
      <Typography variant="caption" sx={{ mt: 1 }}>
        (Mock - {position})
      </Typography>
      <Typography variant="caption" sx={{ mt: 2, color: '#aaa' }}>
        160 x 600
      </Typography>
    </Box>
  );
}
