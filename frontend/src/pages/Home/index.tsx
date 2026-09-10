import { Box, Typography, Container } from '@mui/material';

export default function Home() {
  return (
    <Container maxWidth='md'>
      <Box sx={{ mt: 8, textAlign: 'center' }}>
        <Typography variant='h3' component='h1' gutterBottom color='text.primary' sx={{ fontWeight: 'bold' }}>
          Bienvenido a Crucigrama.ar
        </Typography>
        <Typography variant='h6' color='text.secondary'>
          La mejor plataforma para juegos diarios. Selecciona una categoría arriba para comenzar.
        </Typography>
      </Box>
    </Container>
  );
}
