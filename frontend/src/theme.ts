import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#2B547E', // Azul mate
      dark: '#1C3955', // Azul oscuro mate
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#282C34', // Negro/Gris mate
    },
    background: {
      default: '#F5F5F5', // Gris súper claro
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1C3955',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: `
        html, body {
          overflow-x: hidden;
          width: 100%;
          overscroll-behavior-x: none;
        }
      `,
    },
  },
});

export default theme;
