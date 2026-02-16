import axiosClient from './axiosClient';

export const authApi = {
  // Sign in
  signin: async (credentials) => {
    try {
      const response = await axiosClient.post('/auth/signin', credentials);
      return response.data;
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 400) {
        // RG_2: Message exact selon UC-1
        throw new Error('Login ou mot de passe erronés');
      }
      throw new Error('Erreur de connexion au serveur');
    }
  },

  // UC-1: Changer mot de passe
  changePassword: async (passwordData) => {
    try {
      const response = await axiosClient.post('/auth/change-password', passwordData);
      return response.data;
    } catch (error) {
      if (error.response?.status === 400) {
        throw new Error('Ancien mot de passe incorrect');
      }
      throw new Error('Erreur lors du changement de mot de passe');
    }
  }
};

export default authApi;
