import api, { API_BASE_URL } from './api';

export interface User {
  pk: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  avatar?: string;
  saldo_pistas?: number;
}

export const loginWithGoogle = async (accessToken: string) => {
  const response = await api.post('/api/auth/google/', {
    access_token: accessToken,
  });
  return response.data;
};

export const checkAuthStatus = async (): Promise<User | null> => {
  try {
    const response = await api.get('/api/auth/user/');
    const user = response.data;
    
    // En desarrollo usamos URL relativa para aprovechar el proxy /media de Vite.
    // En producción (Vercel + Render), conservamos el origen del backend.
    if (user && user.avatar) {
      if (import.meta.env.DEV) {
        user.avatar = user.avatar.replace(/^https?:\/\/[^\/]+/, '');
      } else if (user.avatar.startsWith('/') && API_BASE_URL) {
        user.avatar = `${API_BASE_URL}${user.avatar}`;
      }
    }
    
    return user;
  } catch (error) {
    return null;
  }
};

export const logoutUser = async () => {
  try {
    await api.post('/api/auth/logout/');
  } catch (error) {
    console.error('Logout error', error);
  }
};
