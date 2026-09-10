import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import theme from './theme';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Crucigramas from './pages/Crucigramas';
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
            <Navbar />
            <Routes>
              <Route path='/' element={<Home />} />
              <Route path='/crucigramas' element={<Crucigramas />} />
              <Route path='/sudokus' element={<Sudokus />} />
              <Route path='/sudokus/arcade' element={<Arcade />} />
              <Route path='/autodefinidos' element={<Autodefinidos />} />
              <Route path='/especiales' element={<Especiales />} />
            </Routes>
          </BrowserRouter>
        </ThemeProvider>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
