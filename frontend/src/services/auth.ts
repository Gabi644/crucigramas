import api from './api';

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
    
    // Make the avatar URL relative so Vite proxy can route it locally, 
    // bypassing Dev Tunnels warning pages
    if (user && user.avatar) {
      user.avatar = user.avatar.replace(/^https?:\/\/[^\/]+/, '');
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
