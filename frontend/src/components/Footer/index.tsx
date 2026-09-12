import { useState } from 'react';
import { Box, Typography, Button, Modal, Fade, Backdrop } from '@mui/material';

export default function Footer() {
  const [modalOpen, setModalOpen] = useState(false);

  const handleOpenModal = () => setModalOpen(true);
  const handleCloseModal = () => setModalOpen(false);

  return (
    <Box
      component="footer"
      sx={{
        bgcolor: 'primary.main',
        color: 'white',
        py: 2,
        px: { xs: 2, md: 4 },
        mt: 'auto',
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 1
      }}
    >
      <Typography variant="body2" sx={{ opacity: 0.9 }}>
        &copy; {new Date().getFullYear()} Crucigrama.ar. Todos los derechos reservados.
      </Typography>
      <Button
        onClick={handleOpenModal}
        sx={{
          color: 'white',
          textTransform: 'none',
          opacity: 0.9,
          '&:hover': { opacity: 1, textDecoration: 'underline' }
        }}
        size="small"
      >
        Términos y Condiciones
      </Button>

      <Modal
        open={modalOpen}
        onClose={handleCloseModal}
        closeAfterTransition
        disableScrollLock
        slots={{ backdrop: Backdrop }}
        slotProps={{ backdrop: { timeout: 500 } }}
      >
        <Fade in={modalOpen}>
          <Box sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: { xs: '90%', md: 600 },
            maxHeight: '90vh',
            overflowY: 'auto',
            bgcolor: 'background.paper',
            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
            p: 5,
            borderRadius: 3,
            color: 'text.primary'
          }}>
            <Typography variant='h5' component='h2' color='primary.dark' sx={{ fontWeight: 600, mb: 3 }}>
              Términos, Condiciones y Privacidad
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Bienvenido a Crucigrama.ar. Al utilizar nuestro sitio, aceptas las siguientes condiciones:
              </Typography>

              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>1. Privacidad y Datos Personales</Typography>
                <Typography variant="body2" color="text.secondary">
                  Si decides iniciar sesión utilizando tu cuenta de Google, recopilaremos de forma segura tu nombre, dirección de correo electrónico y fotografía de perfil. Estos datos se utilizan exclusivamente para mantener tu progreso, sincronizar tu saldo de pistas y brindarte una experiencia personalizada. No compartimos, vendemos ni distribuimos tu información a terceros bajo ninguna circunstancia.
                </Typography>
              </Box>

              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>2. Propiedad Intelectual</Typography>
                <Typography variant="body2" color="text.secondary">
                  El diseño del sitio, el código fuente y el contenido de los juegos generados son propiedad exclusiva de Crucigrama.ar. Queda prohibida la copia, reproducción o distribución del contenido sin previa autorización.
                </Typography>
              </Box>

              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>3. Uso del Servicio</Typography>
                <Typography variant="body2" color="text.secondary">
                  Nuestros juegos se ofrecen de forma gratuita con fines de entretenimiento. El servicio se proporciona "tal cual", y no nos hacemos responsables por la pérdida de progreso, interrupciones temporales del sitio o errores técnicos.
                </Typography>
              </Box>

              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>4. Cookies y Tecnologías Similares</Typography>
                <Typography variant="body2" color="text.secondary">
                  Utilizamos cookies esenciales y almacenamiento local en tu navegador (LocalStorage) únicamente con el fin de mantener tu sesión activa y guardar tus preferencias de juego.
                </Typography>
              </Box>
            </Box>

            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
              <Button variant="contained" onClick={handleCloseModal} sx={{ px: 4 }}>
                Entendido
              </Button>
            </Box>
          </Box>
        </Fade>
      </Modal>
    </Box>
  );
}
