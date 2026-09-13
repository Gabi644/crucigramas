import { useState } from 'react';
import { AppBar, Toolbar, Typography, Box, IconButton, Button, Avatar, Modal, Fade, Backdrop, Menu, MenuItem, SwipeableDrawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Divider } from '@mui/material';
import GridOnIcon from '@mui/icons-material/GridOn';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import LoginIcon from '@mui/icons-material/Login';
import BorderAllIcon from '@mui/icons-material/BorderAll';
import AppsIcon from '@mui/icons-material/Apps';
import AbcIcon from '@mui/icons-material/Abc';
import StarIcon from '@mui/icons-material/Star';
import { Link, useLocation } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import { useAuth } from '../../context/AuthContext';
import { loginWithGoogle, checkAuthStatus } from '../../services/auth';

const pages = ['Crucigramas', 'Sudokus', 'Autodefinidos', 'Especiales'];

const getIconForPage = (page: string) => {
  switch (page) {
    case 'Crucigramas': return <BorderAllIcon />;
    case 'Sudokus': return <AppsIcon />;
    case 'Autodefinidos': return <AbcIcon />;
    case 'Especiales': return <StarIcon />;
    default: return <GridOnIcon />;
  }
};

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const location = useLocation();
  const { user, setUser, logout } = useAuth();

  const handleOpenModal = () => setModalOpen(true);
  const handleCloseModal = () => setModalOpen(false);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogout = async () => {
    handleMenuClose();
    await logout();
    if (location.pathname.includes('/arcade')) {
      window.location.href = '/sudokus';
    } else {
      window.location.reload();
    }
  };

  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        await loginWithGoogle(tokenResponse.access_token);
        const userData = await checkAuthStatus();
        setUser(userData);
        handleCloseModal();
      } catch (error) {
        console.error("Login falló", error);
      }
    },
    onError: () => console.error('Login falló')
  });

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2, bgcolor: '#f5f7fa' }}>
        <Avatar sx={{ width: 48, height: 48, bgcolor: 'primary.main', color: 'white' }}>
          {user?.avatar ? (
            <img src={user.avatar} referrerPolicy="no-referrer" alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
          ) : (
            (user?.first_name?.[0] || user?.username?.[0] || 'U').toUpperCase()
          )}
        </Avatar>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: 'primary.dark' }}>
            {user ? (user.first_name || user.username) : 'Invitado'}
          </Typography>
        </Box>
      </Box>
      <Divider />

      {/* Links */}
      <List sx={{ flexGrow: 1, overflowY: 'auto', pt: 0 }}>
        {pages.map((page) => (
          <Box key={page}>
            <ListItem disablePadding>
              <ListItemButton component={Link} to={'/' + page.toLowerCase()} onClick={handleDrawerToggle} sx={{ py: 2 }}>
                <ListItemIcon sx={{ color: 'primary.main', minWidth: 40 }}>
                  {getIconForPage(page)}
                </ListItemIcon>
                <ListItemText disableTypography primary={<Typography sx={{ fontWeight: 500 }}>{page}</Typography>} />
              </ListItemButton>
            </ListItem>
            <Divider />
          </Box>
        ))}
      </List>

      {/* Bottom action */}
      <Box sx={{ p: 2, bgcolor: '#f5f7fa' }}>
        {user ? (
          <Button fullWidth variant="outlined" color="error" startIcon={<LogoutIcon />} onClick={() => { handleDrawerToggle(); handleLogout(); }} sx={{ py: 1.5, borderRadius: 2 }}>
            Cerrar sesión
          </Button>
        ) : (
          <Button fullWidth variant="contained" startIcon={<LoginIcon />} onClick={() => { handleDrawerToggle(); handleOpenModal(); }} sx={{ py: 1.5, borderRadius: 2 }}>
            Iniciar sesión
          </Button>
        )}
      </Box>
    </Box>
  );

  return (
    <>
      <AppBar position='sticky' elevation={0} sx={{ backgroundColor: 'primary.main' }}>
        <Toolbar disableGutters sx={{ px: { xs: 2, md: 4 }, height: '64px', minHeight: '64px !important' }}>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          {/* Spacer on mobile to push title to the right */}
          <Box sx={{ flexGrow: 1, display: { xs: 'flex', md: 'none' } }} />

          <GridOnIcon sx={{ display: 'flex', mr: 1, color: 'white' }} />
          <Typography
            variant='h6'
            noWrap
            component={Link}
            to='/'
            sx={{
              mr: { xs: 0, md: 2 },
              display: 'flex',
              fontFamily: 'monospace',
              fontWeight: 700,
              color: 'white',
              textDecoration: 'none',
            }}
          >
            Crucigrama.ar
          </Typography>

          <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' }, ml: 4, height: '100%' }}>
            {/* Línea exterior izquierda */}
            <Box sx={{ height: '100%', width: '1px', backgroundColor: 'rgba(255, 255, 255, 0.4)' }} />

            {pages.map((page) => {
              const path = '/' + page.toLowerCase();
              const isActive = location.pathname === path || location.pathname.startsWith(path + '/');

              return (
                <Box key={page} sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
                  <Button
                    component={Link}
                    to={path}
                    sx={{
                      height: '100%',
                      color: isActive ? 'white' : 'white',
                      backgroundColor: isActive ? 'rgba(52, 168, 245, 0.7)' : 'transparent',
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
                    <Typography variant='body1' sx={{ fontWeight: isActive ? 600 : 500, letterSpacing: 0.5 }}>
                      {page}
                    </Typography>
                  </Button>

                  {/* Línea interior / exterior derecha */}
                  <Box sx={{ height: '100%', width: '1px', backgroundColor: 'rgba(255, 255, 255, 0.4)' }} />
                </Box>
              )
            })}
          </Box>

          <Box sx={{ flexGrow: 0, height: '100%', display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 2 }}>
            {user && (
              <Typography variant="body1" color="white" sx={{ fontWeight: 600, display: { xs: 'none', sm: 'block' } }}>
                {user.first_name + ' ' + user.last_name || user.username || 'Usuario'}
              </Typography>
            )}
            <IconButton onClick={user ? handleMenuOpen : handleOpenModal} sx={{ p: 0 }}>
              <Avatar sx={{ width: 32, height: 32, bgcolor: 'white', color: 'primary.main' }}>
                {user?.avatar ? (
                  <img src={user.avatar} referrerPolicy="no-referrer" alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                ) : (
                  (user?.first_name?.[0] || user?.username?.[0] || 'U').toUpperCase()
                )}
              </Avatar>
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              disableScrollLock
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              slotProps={{
                paper: {
                  elevation: 0,
                  sx: {
                    overflow: 'visible',
                    filter: 'drop-shadow(0px 4px 12px rgba(0,0,0,0.15))',
                    mt: 1.5,
                    borderRadius: 2,
                    minWidth: 160,
                    '&::before': {
                      content: '""',
                      display: 'block',
                      position: 'absolute',
                      top: 0,
                      right: 14,
                      width: 10,
                      height: 10,
                      backgroundColor: 'white',
                      transform: 'translateY(-50%) rotate(45deg)',
                      zIndex: 0,
                    },
                  },
                }
              }}
            >
              <MenuItem onClick={handleLogout} sx={{ py: 1.5, color: 'error.main' }}>
                <ListItemIcon>
                  <LogoutIcon fontSize="small" color="error" />
                </ListItemIcon>
                Cerrar Sesión
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <SwipeableDrawer
        variant="temporary"
        open={mobileOpen}
        onOpen={() => setMobileOpen(true)}
        onClose={() => setMobileOpen(false)}
        disableScrollLock={true}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile.
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 280, borderRight: 'none', boxShadow: '4px 0 24px rgba(0,0,0,0.1)' },
        }}
      >
        {drawerContent}
      </SwipeableDrawer>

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
            width: { xs: '90%', sm: 450 },
            bgcolor: 'background.paper',
            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
            p: 5,
            borderRadius: 3,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}>
            <Typography variant='h6' component='h2' color='primary.dark' sx={{ fontWeight: 600, mb: 4 }}>
              Inicia sesión para guardar tu progreso
            </Typography>
            <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
              <Button
                variant="outlined"
                size="large"
                fullWidth
                onClick={() => login()}
                startIcon={
                  <svg width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                    <path fill="none" d="M0 0h48v48H0z" />
                  </svg>
                }
                sx={{
                  textTransform: 'none',
                  fontWeight: 500,
                  fontSize: '15px',
                  fontFamily: 'Roboto, sans-serif',
                  borderColor: '#dadce0',
                  color: '#3c4043',
                  py: 1,
                  '&:hover': {
                    backgroundColor: '#f8f9fa',
                    borderColor: '#dadce0',
                    boxShadow: '0 1px 2px 0 rgba(60,64,67,0.3)'
                  }
                }}
              >
                Iniciar sesión con Google
              </Button>
            </Box>
          </Box>
        </Fade>
      </Modal>
    </>
  );
}
