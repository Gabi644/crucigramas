import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import theme from './theme';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MobileAdAnchor from './components/AdPlaceholder/MobileAdAnchor';
import Home from './pages/Home';
import Crucigramas from './pages/Crucigramas';
import CrucigramasArcade from './pages/Crucigramas/Arcade';
import Sudokus from './pages/Sudokus';
import Autodefinidos from './pages/Autodefinidos';
import Especiales from './pages/Especiales';
import Arcade from './pages/Arcade';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './context/AuthContext';

function App() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <AuthProvider>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <BrowserRouter>
            <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', pb: { xs: '60px', md: 0 } }}>
              <Navbar />
              <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <Routes>
                  <Route path='/' element={<Home />} />
                  <Route path='/crucigramas' element={<Crucigramas />} />
                  <Route path='/crucigramas/arcade' element={<CrucigramasArcade />} />
                  <Route path='/sudokus' element={<Sudokus />} />
                  <Route path='/sudokus/arcade' element={<Arcade />} />
                  <Route path='/autodefinidos' element={<Autodefinidos />} />
                  <Route path='/especiales' element={<Especiales />} />
                </Routes>
              </Box>
              <Footer />
            </Box>
            <MobileAdAnchor />
          </BrowserRouter>
        </ThemeProvider>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
