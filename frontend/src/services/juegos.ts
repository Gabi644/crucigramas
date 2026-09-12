import api from './api';

export const getJuegoDiario = async (tipo: string, fecha: string) => {
  const response = await api.get(`/api/juegos/diario/?tipo=${tipo}&fecha=${fecha}`);
  return response.data;
};

export const getJuegoArcade = async (tipo: string = 'sudoku') => {
  const response = await api.get(`/api/juegos/arcade/?tipo=${tipo}`);
  return response.data;
};

export const getJuegoById = async (id: number) => {
  const response = await api.get(`/api/juegos/${id}/`);
  return response.data;
};
