import axiosClient from './axiosClient';

export const clientDashboardApi = {
  // UC-4: Récupérer mes comptes bancaires
  getMyBankAccounts: async () => {
    try {
      console.log('📡 API Call: GET /api/rest/client/my-accounts');
      const response = await axiosClient.get('/api/rest/client/my-accounts');
      console.log('✅ Réponse reçue:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur API getMyBankAccounts:', error);
      console.error('Status:', error.response?.status);
      console.error('Data:', error.response?.data);
      throw error; // On propage l'erreur complète au lieu de créer une nouvelle
    }
  },

  // UC-4: Récupérer le compte par défaut (le plus récemment mouvementé)
  getDefaultAccount: async () => {
    try {
      console.log('📡 API Call: GET /api/rest/client/default-account');
      const response = await axiosClient.get('/api/rest/client/default-account');
      console.log('✅ Réponse reçue:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur API getDefaultAccount:', error);
      throw error;
    }
  },

  // UC-4: Récupérer les 10 dernières transactions d'un compte
  getLast10Transactions: async (rib) => {
    try {
      const response = await axiosClient.get(`/api/rest/client/account/${rib}/transactions/recent`);
      return response.data;
    } catch (error) {
      throw new Error('Erreur lors de la récupération des transactions');
    }
  },

  // UC-4: Pagination des transactions
  getTransactionsPaginated: async (rib, page = 0, size = 10) => {
    try {
      const response = await axiosClient.get(`/api/rest/client/account/${rib}/transactions?page=${page}&size=${size}`);
      return response.data;
    } catch (error) {
      throw new Error('Erreur lors de la récupération des transactions');
    }
  },

  // Profil client
  getClientProfile: async () => {
    try {
      const response = await axiosClient.get('/api/rest/client/profile');
      return response.data;
    } catch (error) {
      throw new Error('Erreur lors de la récupération du profil client');
    }
  },

  // Téléchargement de reçu de transaction
  downloadTransactionReceipt: async (transactionId) => {
    try {
      const response = await axiosClient.post(`/api/rest/client/transaction/${transactionId}/download-receipt`);
      return response.data;
    } catch (error) {
      throw new Error('Erreur lors de la génération du reçu');
    }
  },

  // Génération de relevé de compte
  generateAccountStatement: async (rib) => {
    try {
      const response = await axiosClient.post(`/api/rest/client/account/${rib}/statement`);
      return response.data;
    } catch (error) {
      throw new Error('Erreur lors de la génération du relevé');
    }
  },

  // Téléchargement direct de PDF
  downloadPdf: async (filename) => {
    try {
      const response = await axiosClient.get(`/api/rest/pdf/download/${filename}`, {
        responseType: 'blob'
      });

      // Créer un lien de téléchargement
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      return { success: true, message: 'PDF téléchargé avec succès' };
    } catch (error) {
      throw new Error('Erreur lors du téléchargement du PDF');
    }
  }
};

export default clientDashboardApi;
