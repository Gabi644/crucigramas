import axios from 'axios';

const api = axios.create({
  baseURL: 'https://pwbc12kr-8040.brs.devtunnels.ms',
  withCredentials: true,
});

export default api;
