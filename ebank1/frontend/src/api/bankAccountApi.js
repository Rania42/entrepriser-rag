import axiosClient from './axiosClient';

export const bankAccountApi = {
  // Create new bank account (UC-3) - matches backend /api/rest/bank/create
  createBankAccount: async (accountData) => {
    try {
      const response = await axiosClient.post('/api/rest/bank/create', accountData);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error('Client introuvable');
      }
      if (error.response?.status === 400) {
        const message = error.response.data?.message || error.response.data?.error;
        if (message && message.includes('RIB')) {
          throw new Error('Ce RIB existe déjà');
        }
        throw new Error(message || 'Données invalides');
      }
      throw new Error('Erreur lors de la création du compte');
    }
  },

  // Get all bank accounts - matches backend /api/rest/bank/all
  getAllBankAccounts: async () => {
    try {
      const response = await axiosClient.get('/api/rest/bank/all');
      return response.data;
    } catch (error) {
      throw new Error('Erreur lors de la récupération des comptes');
    }
  },

  // Get bank account by RIB - matches backend /api/rest/bank?rib=
  getBankAccountByRib: async (rib) => {
    try {
      const response = await axiosClient.get(`/api/rest/bank?rib=${rib}`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error('Compte introuvable');
      }
      throw new Error('Erreur lors de la récupération du compte');
    }
  },

  // Get bank accounts for current user (client) - uses new dedicated endpoint
  getMyBankAccounts: async () => {
    try {
      const response = await axiosClient.get('/api/rest/client/my-accounts');
      return response.data;
    } catch (error) {
      throw new Error('Erreur lors de la récupération de vos comptes');
    }
  },

  // Get specific bank account for current user
  getMyBankAccountByRib: async (rib) => {
    try {
      const response = await axiosClient.get(`/api/rest/client/my-account/${rib}`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error('Ce compte ne vous appartient pas');
      }
      throw new Error('Erreur lors de la récupération du compte');
    }
  }
};

export default bankAccountApi;
