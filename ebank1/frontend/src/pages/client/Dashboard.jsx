import React, { useState, useEffect, useCallback } from 'react';
import clientDashboardApi from '../../api/clientDashboardApi';
import AccountCard from '../../components/AccountCard';
import TransactionTable from '../../components/TransactionTable';
import Pagination from '../../components/Pagination';
import Loading from '../../components/Loading';
import { useToasts } from '../../components/Toasts';

const Dashboard = () => {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [loadError, setLoadError] = useState(null);
  const transactionsPerPage = 10;

  const { showError } = useToasts();

  const loadBankAccounts = useCallback(async () => {
    setIsLoadingAccounts(true);
    setLoadError(null);
    try {
      console.log('🔄 Chargement des comptes bancaires...');
      // UC-4: Récupération des comptes du client connecté
      const response = await clientDashboardApi.getMyBankAccounts();
      console.log('✅ Comptes récupérés:', response);
      setAccounts(response || []);

      // UC-4: Si plusieurs comptes, afficher le plus récemment mouvementé par défaut
      if (response && response.length > 0) {
        try {
          console.log('🔄 Récupération du compte par défaut...');
          // Appeler l'endpoint backend pour obtenir le compte par défaut
          const defaultAccount = await clientDashboardApi.getDefaultAccount();
          if (defaultAccount) {
            console.log('✅ Compte par défaut trouvé:', defaultAccount.rib);
            setSelectedAccount(defaultAccount);
          } else {
            console.log('⚠️ Pas de compte par défaut, utilisation du premier compte');
            setSelectedAccount(response[0]);
          }
        } catch (e) {
          // Fallback au premier compte si l'endpoint échoue
          console.warn('⚠️ Erreur récupération compte par défaut, fallback au premier:', e.message);
          setSelectedAccount(response[0]);
        }
      } else {
        console.log('ℹ️ Aucun compte bancaire trouvé');
      }
    } catch (error) {
      console.error('❌ Erreur lors du chargement des comptes:', error);
      console.error('Détails de l\'erreur:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        config: error.config
      });

      if (error.response?.status === 403) {
        const errorMsg = "Vous n'avez pas les permissions nécessaires pour accéder à vos comptes. Veuillez contacter l'administrateur.";
        setLoadError(errorMsg);
        showError(errorMsg);
      } else if (error.response?.status === 401) {
        const errorMsg = "Votre session a expiré. Veuillez vous reconnecter.";
        setLoadError(errorMsg);
        showError(errorMsg);
        // La redirection sera gérée par l'intercepteur axios
      } else {
        const errorMsg = error.response?.data?.message || error.message || "Erreur lors du chargement de vos comptes";
        setLoadError(errorMsg);
        showError(errorMsg);
      }
    } finally {
      setIsLoadingAccounts(false);
    }
  }, [showError]);

  const loadTransactions = useCallback(async (rib, page = 1) => {
    setIsLoadingTransactions(true);
    try {
      let response;
      if (page === 1) {
        // UC-4: Les dix dernières opérations pour la première page
        response = await clientDashboardApi.getLast10Transactions(rib);
        setTransactions(response || []);
        setTotalTransactions(response?.length || 0);
        setTotalPages(1);
      } else {
        // UC-4: Pagination pour consulter les autres opérations
        response = await clientDashboardApi.getTransactionsPaginated(rib, page - 1, transactionsPerPage);
        setTransactions(response || []);
        setTotalTransactions(response?.length || 0);
        setTotalPages(Math.max(1, Math.ceil((response?.length || 0) / transactionsPerPage)));
      }
    } catch (error) {
      showError('Erreur lors du chargement des transactions');
      setTransactions([]);
      console.error('Error loading transactions:', error);
    } finally {
      setIsLoadingTransactions(false);
    }
  }, [showError, transactionsPerPage]);

  // Load user's bank accounts
  useEffect(() => {
    loadBankAccounts();
  }, [loadBankAccounts]);

  // Load transactions when account is selected or page changes
  useEffect(() => {
    if (selectedAccount) {
      loadTransactions(selectedAccount.rib, currentPage);
    }
  }, [selectedAccount, currentPage, loadTransactions]);

  const handleAccountSelect = (account) => {
    setSelectedAccount(account);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MAD'
    }).format(amount || 0);
  };

  const getTotalBalance = () => {
    return accounts.reduce((total, account) => total + (account.amount || 0), 0);
  };

  if (isLoadingAccounts) {
    return <Loading message="Chargement de votre tableau de bord..." />;
  }

  if (loadError) {
    return (
      <div className="container mt-4">
        <div className="row">
          <div className="col-12">
            <div className="card border-danger">
              <div className="card-body text-center py-5">
                <i className="fas fa-exclamation-triangle text-danger mb-3" style={{ fontSize: '4rem' }}></i>
                <h4 className="text-danger">Erreur de chargement</h4>
                <p className="text-muted mb-4">{loadError}</p>
                <button
                  className="btn btn-primary"
                  onClick={() => loadBankAccounts()}
                >
                  <i className="fas fa-redo me-2"></i>
                  Réessayer
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      {/* Page Header - Premium Design */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card border-0 overflow-hidden" style={{
            background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #1e3a5f 100%)',
            borderRadius: '20px',
            boxShadow: '0 10px 40px rgba(30, 58, 95, 0.3)'
          }}>
            {/* Pattern Overlay */}
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.03"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
              opacity: 0.5
            }}></div>

            <div className="card-body p-4 position-relative">
              <div className="row align-items-center">
                <div className="col-md-8">
                  <div className="d-flex align-items-center mb-2">
                    <div className="d-flex align-items-center justify-content-center rounded-circle me-3" style={{
                      width: '50px',
                      height: '50px',
                      background: 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)',
                      boxShadow: '0 4px 15px rgba(212, 175, 55, 0.3)'
                    }}>
                      <i className="fas fa-chart-line text-dark" style={{ fontSize: '1.25rem' }}></i>
                    </div>
                    <div>
                      <h2 className="mb-0 text-white fw-bold">Tableau de bord</h2>
                      <p className="text-white-50 mb-0 small">Bienvenue dans votre espace bancaire</p>
                    </div>
                  </div>
                </div>
                <div className="col-md-4 text-md-end mt-3 mt-md-0">
                  <div className="d-inline-block p-3 rounded-3" style={{
                    background: 'rgba(255,255,255,0.1)',
                    backdropFilter: 'blur(10px)'
                  }}>
                    <small className="text-white-50 d-block mb-1">Solde total</small>
                    <h3 className={`mb-0 fw-bold ${getTotalBalance() >= 0 ? 'text-success' : 'text-danger'}`} style={{
                      color: getTotalBalance() >= 0 ? '#10b981' : '#ef4444'
                    }}>
                      {formatAmount(getTotalBalance())}
                    </h3>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {accounts.length === 0 ? (
        <div className="row">
          <div className="col-12">
            <div className="card border-0" style={{ borderRadius: '20px' }}>
              <div className="card-body text-center py-5">
                <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-4" style={{
                  width: '100px',
                  height: '100px',
                  background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)'
                }}>
                  <i className="fas fa-credit-card text-muted" style={{ fontSize: '2.5rem' }}></i>
                </div>
                <h4 className="text-muted mb-2">Aucun compte bancaire</h4>
                <p className="text-muted mb-4">
                  Vous n'avez pas encore de compte bancaire.<br />
                  Contactez votre conseiller pour en créer un.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Accounts Section */}
          <div className="row mb-4">
            <div className="col-12">
              <div className="card border-0" style={{ borderRadius: '20px' }}>
                <div className="card-header bg-transparent border-0 py-3 px-4">
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center">
                      <div className="d-flex align-items-center justify-content-center rounded me-3" style={{
                        width: '40px',
                        height: '40px',
                        background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                        borderRadius: '10px'
                      }}>
                        <i className="fas fa-wallet text-white"></i>
                      </div>
                      <div>
                        <h5 className="mb-0 fw-bold">Mes comptes</h5>
                        <small className="text-muted">{accounts.length} compte(s) actif(s)</small>
                      </div>
                    </div>
                    <span className="badge px-3 py-2" style={{
                      background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
                      borderRadius: '20px'
                    }}>
                      {accounts.length}
                    </span>
                  </div>
                </div>
                <div className="card-body p-4">
                  {accounts.length === 1 ? (
                    <div className="row">
                      <div className="col-lg-6 col-md-8">
                        <AccountCard
                          account={accounts[0]}
                          isSelected={true}
                        />
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Account Selection Dropdown */}
                      <div className="mb-4">
                        <label htmlFor="accountSelect" className="form-label fw-semibold">
                          <i className="fas fa-hand-pointer me-2 text-muted"></i>
                          Sélectionnez un compte
                        </label>
                        <select
                          id="accountSelect"
                          className="form-select form-select-lg"
                          value={selectedAccount?.rib || ''}
                          onChange={(e) => {
                            const account = accounts.find(acc => acc.rib === e.target.value);
                            if (account) handleAccountSelect(account);
                          }}
                          style={{ borderRadius: '12px' }}
                        >
                          {accounts.map((account) => (
                            <option key={account.rib} value={account.rib}>
                              {account.rib} - {formatAmount(account.amount)}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Selected Account Card */}
                      {selectedAccount && (
                        <div className="row">
                          <div className="col-lg-6 col-md-8">
                            <AccountCard
                              account={selectedAccount}
                              isSelected={true}
                            />
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Transactions Section */}
          {selectedAccount && (
            <div className="row">
              <div className="col-12">
                <div className="card border-0" style={{ borderRadius: '20px' }}>
                  <div className="card-header bg-transparent border-0 py-3 px-4">
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center">
                        <div className="d-flex align-items-center justify-content-center rounded me-3" style={{
                          width: '40px',
                          height: '40px',
                          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                          borderRadius: '10px'
                        }}>
                          <i className="fas fa-history text-white"></i>
                        </div>
                        <div>
                          <h5 className="mb-0 fw-bold">Dernières opérations</h5>
                          <small className="text-muted">Historique récent des transactions</small>
                        </div>
                      </div>
                      <span className="badge px-3 py-2" style={{
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        borderRadius: '20px'
                      }}>
                        {totalTransactions} transaction(s)
                      </span>
                    </div>
                  </div>
                  <div className="card-body p-4">
                    <TransactionTable
                      transactions={transactions}
                      isLoading={isLoadingTransactions}
                      emptyMessage="Aucune opération sur ce compte"
                    />

                    {totalPages > 1 && (
                      <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                        itemsPerPage={transactionsPerPage}
                        totalItems={totalTransactions}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
