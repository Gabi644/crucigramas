import api from './api';

export const getPartidasPorJuego = async (juegoId: number) => {
  const response = await api.get(`/api/partidas/?juego=${juegoId}`);
  return response.data;
};

export const getPartidaById = async (id: number) => {
  const response = await api.get(`/api/partidas/${id}/`);
  return response.data;
};

export const getIncompletasArcade = async (tipo: string = 'sudoku') => {
  const response = await api.get(`/api/partidas/incompletas_arcade/?tipo=${tipo}`);
  return response.data;
};

export const crearPartida = async (payload: any) => {
  const response = await api.post(`/api/partidas/`, payload);
  return response.data;
};

export const actualizarPartida = async (id: number, payload: any) => {
  const response = await api.patch(`/api/partidas/${id}/`, payload);
  return response.data;
};

export const usarPista = async (id: number, grid?: any[][]) => {
  const payload = grid ? { grid } : {};
  const response = await api.post(`/api/partidas/${id}/usar_pista/`, payload);
  return response.data;
};
