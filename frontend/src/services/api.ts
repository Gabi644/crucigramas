import axios from 'axios';

const rawApiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:8040').trim();
// Normaliza la URL base quitando barras finales y un eventual sufijo /api,
// ya que las rutas de los servicios comienzan con /api/...
export const API_BASE_URL = rawApiUrl.replace(/\/+$/, '').replace(/\/api$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export default api;
