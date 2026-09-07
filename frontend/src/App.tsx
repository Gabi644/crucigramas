import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import theme from './theme';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Crucigramas from './pages/Crucigramas';
import Sudokus from './pages/Sudokus';
import Autodefinidos from './pages/Autodefinidos';
import Especiales from './pages/Especiales';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/crucigramas' element={<Crucigramas />} />
          <Route path='/sudokus' element={<Sudokus />} />
          <Route path='/autodefinidos' element={<Autodefinidos />} />
          <Route path='/especiales' element={<Especiales />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
