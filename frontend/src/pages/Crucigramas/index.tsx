import { Box, Typography, Container } from '@mui/material';

export default function Crucigramas() {
  return (
    <Container maxWidth='md'>
      <Box sx={{ mt: 8, textAlign: 'center' }}>
        <Typography variant='h4' component='h1' gutterBottom color='text.primary' fontWeight='bold'>
          Crucigramas
        </Typography>
        <Typography variant='body1' color='text.secondary'>
          Aquí irá la sección de Crucigramas.
        </Typography>
      </Box>
    </Container>
  );
}
