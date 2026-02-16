import axiosClient from './axiosClient';

export const adminApi = {
  // =========================
  // GESTION DES CLIENTS
  // =========================

  // Récupérer tous les clients
  getAllCustomers: async () => {
    try {
      const response = await axiosClient.get('/api/rest/admin/customers');
      return response.data;
    } catch (error) {
      throw new Error('Erreur lors de la récupération des clients');
    }
  },

  // Créer un client
  createCustomer: async (customerData) => {
    try {
      const response = await axiosClient.post('/api/rest/admin/customers', customerData);
      return response.data;
    } catch (error) {
      if (error.response?.status === 400) {
        const message = error.response.data?.message || error.response.data?.error;
        if (message && message.includes('identity')) {
          throw new Error('Ce numéro d\'identité existe déjà');
        }
        if (message && message.includes('username')) {
          throw new Error('Cet email est déjà utilisé');
        }
        throw new Error(message || 'Données invalides');
      }
      throw new Error('Erreur lors de la création du client');
    }
  },

  // Récupérer un client par identité
  getCustomerByIdentity: async (identityRef) => {
    try {
      const response = await axiosClient.get(`/api/rest/admin/customers/${identityRef}`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error('Client introuvable');
      }
      throw new Error('Erreur lors de la récupération du client');
    }
  },

  // Modifier un client
  updateCustomer: async (identityRef, customerData) => {
    try {
      const response = await axiosClient.put(`/api/rest/admin/customers/${identityRef}`, customerData);
      return response.data;
    } catch (error) {
      throw new Error('Erreur lors de la modification du client');
    }
  },

  // Supprimer un client
  deleteCustomer: async (identityRef) => {
    try {
      const response = await axiosClient.delete(`/api/rest/admin/customers/${identityRef}`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 400) {
        const message = error.response.data?.message || error.response.data?.error;
        // Message personnalisé si le client a des comptes avec solde
        if (message && message.includes('solde')) {
          throw new Error(message);
        }
        throw new Error(message || 'Impossible de supprimer ce client');
      }
      throw new Error('Erreur lors de la suppression du client');
    }
  },

  // Régénérer le mot de passe d'un client et l'envoyer par email
  regeneratePassword: async (identityRef) => {
    try {
      const response = await axiosClient.post(`/api/rest/admin/customers/${identityRef}/regenerate-password`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 400) {
        const message = error.response.data?.message || error.response.data?.error;
        throw new Error(message || 'Impossible de régénérer le mot de passe');
      }
      throw new Error('Erreur lors de la régénération du mot de passe');
    }
  },

  // =========================
  // GESTION DES COMPTES BANCAIRES
  // =========================

  // Récupérer tous les comptes
  getAllBankAccounts: async () => {
    try {
      const response = await axiosClient.get('/api/rest/admin/bank-accounts');
      return response.data;
    } catch (error) {
      throw new Error('Erreur lors de la récupération des comptes');
    }
  },

  // Créer un compte bancaire
  createBankAccount: async (accountData) => {
    try {
      const response = await axiosClient.post('/api/rest/admin/bank-accounts', accountData);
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

  // Récupérer un compte par RIB
  getBankAccountByRib: async (rib) => {
    try {
      const response = await axiosClient.get(`/api/rest/admin/bank-accounts/${rib}`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error('Compte introuvable');
      }
      throw new Error('Erreur lors de la récupération du compte');
    }
  },

  // Récupérer les comptes d'un client
  getCustomerBankAccounts: async (identityRef) => {
    try {
      const response = await axiosClient.get(`/api/rest/admin/customers/${identityRef}/bank-accounts`);
      return response.data;
    } catch (error) {
      throw new Error('Erreur lors de la récupération des comptes du client');
    }
  },

  // Changer le statut d'un compte bancaire (OPENED, BLOCKED, CLOSED)
  changeAccountStatus: async (rib, status) => {
    try {
      const response = await axiosClient.put(`/api/rest/admin/bank-accounts/${rib}/status?status=${status}`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 400) {
        const message = error.response.data?.message || error.response.data?.error;
        throw new Error(message || 'Impossible de changer le statut du compte');
      }
      throw new Error('Erreur lors du changement de statut du compte');
    }
  },

  // =========================
  // SURVEILLANCE ET STATISTIQUES
  // =========================

  // Récupérer les statistiques du dashboard admin
  getDashboardStats: async () => {
    try {
      const response = await axiosClient.get('/api/rest/admin/dashboard/stats');
      return response.data;
    } catch (error) {
      throw new Error('Erreur lors de la récupération des statistiques');
    }
  },

  // Récupérer le rapport d'audit d'un compte
  getAccountAuditReport: async (rib, days = 30) => {
    try {
      const response = await axiosClient.get(`/api/rest/admin/audit/account/${rib}?days=${days}`);
      return response.data;
    } catch (error) {
      throw new Error('Erreur lors de la génération du rapport d\'audit');
    }
  },

  // Récupérer toutes les transactions (pour admin/agent)
  getAllTransactions: async () => {
    try {
      const response = await axiosClient.get('/api/rest/admin/transactions');
      return response.data;
    } catch (error) {
      console.error('Erreur getAllTransactions:', error);
      throw new Error('Erreur lors de la récupération des transactions');
    }
  },

  // Récupérer les activités récentes (dernières transactions, créations, etc.)
  getRecentActivities: async () => {
    try {
      const response = await axiosClient.get('/api/rest/admin/dashboard/recent-activities');
      return response.data;
    } catch (error) {
      console.error('Erreur getRecentActivities:', error);
      // Retourner un tableau vide en cas d'erreur pour ne pas bloquer le dashboard
      return [];
    }
  }
};

export default adminApi;
