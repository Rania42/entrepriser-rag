import axiosClient from './axiosClient';

export const transactionApi = {
  // Create wire transfer (UC-5) - matches backend /api/rest/transaction/create
  createWireTransfer: async (transferData) => {
    try {
      const response = await axiosClient.post('/api/rest/transaction/create', transferData);
      return response.data;
    } catch (error) {
      if (error.response?.status === 400) {
        const message = error.response.data?.message || error.response.data?.error;
        // RG_12: Message exact selon UC-5
        if (message && (message.includes('solde') || message.includes('insuffisant'))) {
          throw new Error('Le solde de compte doit être supérieur au montant du virement');
        }
        // RG_11: Message exact selon UC-5
        if (message && (message.includes('bloqué') || message.includes('clôturé'))) {
          throw new Error('Le compte bancaire ne doit pas être bloqué ou clôturé');
        }
        throw new Error(message || 'Données invalides');
      }
      throw new Error('Erreur lors du virement');
    }
  },

  // Get transactions list - matches backend GET /api/rest/transaction with query params
  getTransactionsList: async (requestData) => {
    try {
      const params = new URLSearchParams(requestData).toString();
      const response = await axiosClient.get(`/api/rest/transaction?${params}`);
      return response.data;
    } catch (error) {
      throw new Error('Erreur lors de la récupération des transactions');
    }
  },

  // Get transactions for a specific RIB (for client dashboard)
  getTransactionsByRib: async (rib, page = 0, size = 10) => {
    try {
      const params = new URLSearchParams({
        rib: rib,
        page: page.toString(),
        size: size.toString()
      }).toString();
      const response = await axiosClient.get(`/api/rest/transaction?${params}`);
      return response.data;
    } catch (error) {
      throw new Error('Erreur lors de la récupération des transactions');
    }
  }
};

export default transactionApi;
