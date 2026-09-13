import { Box, Typography, Card, CardContent, CardActionArea, Chip } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AppsIcon from '@mui/icons-material/Apps';
import BorderAllIcon from '@mui/icons-material/BorderAll';
import AbcIcon from '@mui/icons-material/Abc';
import StarIcon from '@mui/icons-material/Star';
import AdPlaceholder from '../../components/AdPlaceholder';

const GAMES = [
  { title: 'Crucigramas', desc: 'Pon a prueba tu vocabulario y cultura general con nuestros crucigramas diarios.', icon: <BorderAllIcon sx={{ fontSize: 40 }} />, path: '/crucigramas', active: true },
  { title: 'Sudokus', desc: 'Resuelve el clásico puzle numérico. Entrena tu lógica diariamente.', icon: <AppsIcon sx={{ fontSize: 40 }} />, path: '/sudokus', active: true },
  { title: 'Autodefinidos', desc: 'Descubre las palabras guiándote por las definiciones dentro de la misma grilla.', icon: <AbcIcon sx={{ fontSize: 40 }} />, path: '/autodefinidos', active: false },
  { title: 'Especiales', desc: 'Desafíos únicos y variantes temáticas divertidas para los más expertos.', icon: <StarIcon sx={{ fontSize: 40 }} />, path: '/especiales', active: false },
];

export default function Home() {
  const navigate = useNavigate();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 64px)', position: 'relative' }}>
      <Box sx={{ flexGrow: 1, display: 'flex', alignItems: { xs: 'flex-start', lg: 'center' }, gap: { lg: 6, xl: 10 }, width: '100%', px: { xs: 2, lg: 4, xl: 8 }, py: 4 }}>
        
        {/* Ad Izquierdo */}
        <Box sx={{ flex: 1, display: { xs: 'none', lg: 'flex' }, justifyContent: 'flex-start' }}>
          <AdPlaceholder position="left" />
        </Box>

        {/* Contenido Principal */}
        <Box sx={{ flex: { xs: 1, lg: '0 1 auto' }, width: '100%', maxWidth: 1200, mx: 'auto', display: 'flex', flexDirection: 'column', textAlign: 'center', my: { xs: 2, lg: 6 } }}>
          
          <Typography variant='h3' component='h1' gutterBottom color='primary.dark' sx={{ fontWeight: 'bold' }}>
            Bienvenido a Crucigrama.ar
          </Typography>
          <Typography variant='h6' color='text.secondary' sx={{ mb: 6, fontWeight: 400 }}>
            Entrena tu mente diariamente con nuestros juegos clásicos.
          </Typography>

          <Box sx={{ 
            display: 'grid', 
            gridTemplateColumns: { 
              xs: '1fr', 
              sm: 'repeat(2, 1fr)', 
              xl: 'repeat(4, 1fr)' 
            }, 
            gap: 3, 
            width: '100%' 
          }}>
            {GAMES.map((game, index) => (
              <Box key={index} sx={{ height: '100%' }}>
                <Card 
                  elevation={game.active ? 3 : 1}
                  sx={{ 
                    height: '100%', 
                    borderRadius: 3, 
                    border: '1px solid',
                    borderColor: game.active ? 'primary.main' : 'grey.300',
                    opacity: game.active ? 1 : 0.7,
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': game.active ? {
                      transform: 'translateY(-4px)',
                      boxShadow: 6
                    } : {}
                  }}
                >
                  <CardActionArea 
                    onClick={() => game.active && navigate(game.path)}
                    disabled={!game.active}
                    sx={{ height: '100%', p: 2, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', width: '100%', mb: 2, gap: 1 }}>
                      <Box sx={{ color: game.active ? 'primary.main' : 'text.secondary' }}>
                        {game.icon}
                      </Box>
                      <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'text.primary', flexGrow: 1, textAlign: 'left' }}>
                        {game.title}
                      </Typography>
                      {!game.active && (
                        <Chip label="Próximamente" size="small" color="default" sx={{ fontWeight: 'bold' }} />
                      )}
                    </Box>
                    <CardContent sx={{ p: 0, textAlign: 'left' }}>
                      <Typography variant="body1" color="text.secondary">
                        {game.desc}
                      </Typography>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Box>
            ))}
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
