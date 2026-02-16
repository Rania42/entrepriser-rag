import axiosClient from './axiosClient';

export const customerApi = {
  // Create new customer (UC-2) - AGENT_GUICHET only
  createCustomer: async (customerData) => {
    try {
      const response = await axiosClient.post('/api/rest/customer/agent_guichet/create', customerData);
      return response.data;
    } catch (error) {
      if (error.response?.status === 400) {
        const message = error.response.data?.message || error.response.data?.error;
        if (message && message.includes('identity')) {
          throw new Error('Le numéro d\'identité doit être unique');
        }
        if (message && message.includes('username')) {
          throw new Error('L\'adresse mail doit être unique');
        }
        throw new Error(message || 'Données invalides');
      }
      throw new Error('Erreur lors de la création du client');
    }
  },

  // Get all customers - AGENT_GUICHET only
  getAllCustomers: async () => {
    try {
      const response = await axiosClient.get('/api/rest/customer/agent_guichet/all');
      return response.data;
    } catch (error) {
      throw new Error('Erreur lors de la récupération des clients');
    }
  },

  // Get customer by identity
  getCustomerByIdentity: async (identity) => {
    try {
      const response = await axiosClient.get(`/api/rest/customer/identity/${identity}`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error('Client introuvable');
      }
      throw new Error('Erreur lors de la récupération du client');
    }
  }
};

export default customerApi;
