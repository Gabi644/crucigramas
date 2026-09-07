import { useState } from 'react';
import { AppBar, Toolbar, Typography, Box, IconButton, Button, Avatar, Container, Modal, Fade, Backdrop } from '@mui/material';
import GridOnIcon from '@mui/icons-material/GridOn';
import { Link, useLocation } from 'react-router-dom';

const pages = ['Crucigramas', 'Sudokus', 'Autodefinidos', 'Especiales'];

export default function Navbar() {
  const [modalOpen, setModalOpen] = useState(false);
  const location = useLocation();

  const handleOpen = () => setModalOpen(true);
  const handleClose = () => setModalOpen(false);

  return (
    <>
      <AppBar position='sticky' elevation={0} sx={{ backgroundColor: 'primary.main' }}>
        <Toolbar disableGutters sx={{ px: { xs: 2, md: 4 }, height: '64px', minHeight: '64px !important' }}>
          <GridOnIcon sx={{ display: { xs: 'none', md: 'flex' }, mr: 1, color: 'white' }} />
          <Typography
            variant='h6'
            noWrap
            component={Link}
            to='/'
            sx={{
              mr: 2,
              display: { xs: 'none', md: 'flex' },
              fontFamily: 'monospace',
              fontWeight: 700,
              color: 'white',
              textDecoration: 'none',
            }}
          >
            Crucigramas.ar
          </Typography>

          <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' }, ml: 4, height: '100%' }}>
            {/* Línea exterior izquierda */}
            <Box sx={{ height: '100%', width: '1px', backgroundColor: 'rgba(255, 255, 255, 0.4)' }} />

            {pages.map((page, index) => {
              const path = '/' + page.toLowerCase();
              const isActive = location.pathname === path;

              return (
                <Box key={page} sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
                  <Button
                    component={Link}
                    to={path}
                    sx={{
                      height: '100%',
                      color: isActive ? 'white' : 'white',
                      backgroundColor: isActive ? 'rgba(255, 255, 255, 0.15)' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      textTransform: 'none',
                      px: 3,
                      borderRadius: 0,
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        backgroundColor: 'white',
                        color: 'primary.dark',
                      }
                    }}
                  >
                    <Typography variant='body1' fontWeight={isActive ? 600 : 500} sx={{ letterSpacing: 0.5 }}>
                      {page}
                    </Typography>
                  </Button>

                  {/* Línea interior / exterior derecha */}
                  <Box sx={{ height: '100%', width: '1px', backgroundColor: 'rgba(255, 255, 255, 0.4)' }} />
                </Box>
              )
            })}
          </Box>

          <Box sx={{ flexGrow: 0, height: '100%', display: 'flex', alignItems: 'center' }}>
            <IconButton onClick={handleOpen} sx={{ p: 0 }}>
              <Avatar alt='Avatar' sx={{ bgcolor: 'white', color: 'primary.main' }} />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      <Modal
        open={modalOpen}
        onClose={handleClose}
        closeAfterTransition
        slots={{ backdrop: Backdrop }}
        slotProps={{ backdrop: { timeout: 500 } }}
      >
        <Fade in={modalOpen}>
          <Box sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 400,
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 4,
            borderRadius: 2,
            textAlign: 'center'
          }}>
            <Typography variant='h6' component='h2' gutterBottom color='text.primary'>
              Iniciar Sesión
            </Typography>
            <Typography sx={{ mb: 3 }} color='text.secondary'>
              Inicia sesión con Google para guardar tu progreso.
            </Typography>
            <Button variant='contained' color='primary' fullWidth onClick={handleClose}>
              Continuar con Google
            </Button>
          </Box>
        </Fade>
      </Modal>
    </>
  );
}
