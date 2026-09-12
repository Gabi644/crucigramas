import { Box, Typography } from '@mui/material';

export default function MobileAdAnchor() {
  return (
    <Box
      sx={{
        display: { xs: 'flex', md: 'none' }, // Solo visible en mobile
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 60, // Standard mobile banner height
        backgroundColor: 'rgba(0, 0, 0, 0.05)',
        borderTop: '2px dashed #ccc',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'text.secondary',
        zIndex: 1000,
        backdropFilter: 'blur(10px)',
      }}
    >
      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="caption" sx={{ fontWeight: "bold", display: 'block' }}>
          Espacio Publicitario
        </Typography>
        <Typography variant="caption" sx={{ color: '#aaa' }}>
          (Ad Anchor Mobile - 320x50)
        </Typography>
      </Box>
    </Box>
  );
}
