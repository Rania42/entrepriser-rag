import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080';

// Create axios instance
const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Request interceptor to add JWT token
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
axiosClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.log('🌐 Axios interceptor - Erreur:', error.response?.status, error.config?.url);

    if (error.response?.status === 401) {
      // RG_3: Token expired or invalid
      console.log('🌐 Axios interceptor - 401: Token invalide ou expiré');

      // Ne pas rediriger si on est déjà sur la page de login ou sur /auth/signin
      const isLoginPage = window.location.pathname === '/login';
      const isAuthEndpoint = error.config?.url?.includes('/auth/signin');

      if (!isLoginPage && !isAuthEndpoint) {
        console.log('🌐 Axios interceptor - Nettoyage localStorage et redirection vers /login');
        localStorage.clear();
        window.location.href = '/login';
      } else {
        console.log('🌐 Axios interceptor - Déjà sur login ou endpoint auth, pas de redirection');
      }
    } else if (error.response?.status === 403) {
      // Forbidden access - ne pas rediriger automatiquement pour éviter la page blanche
      // Laisser le composant gérer l'erreur
      console.error('🌐 Axios interceptor - Accès interdit (403):', error.response?.data);
      // On rejette l'erreur pour que le composant puisse la gérer
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
