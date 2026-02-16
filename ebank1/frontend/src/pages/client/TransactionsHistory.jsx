import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import clientDashboardApi from '../../api/clientDashboardApi';
import TransactionTable from '../../components/TransactionTable';
import Pagination from '../../components/Pagination';
import Loading from '../../components/Loading';
import { useToasts } from '../../components/Toasts';

const TransactionsHistory = () => {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    transactionType: '',
    amountMin: '',
    amountMax: ''
  });

  const navigate = useNavigate();
  const { showError } = useToasts();
  const transactionsPerPage = 15;

  const loadBankAccounts = useCallback(async () => {
    setIsLoadingAccounts(true);
    try {
      const response = await clientDashboardApi.getMyBankAccounts();
      setAccounts(response);
      if (response && response.length > 0) {
        setSelectedAccount(response[0]);
      }
    } catch (error) {
      showError(error.message);
    } finally {
      setIsLoadingAccounts(false);
    }
  }, [showError]);

  const loadTransactions = useCallback(async (rib, page = 1) => {
    setIsLoadingTransactions(true);
    try {
      const response = await clientDashboardApi.getTransactionsPaginated(rib, page - 1, transactionsPerPage);
      setTransactions(response || []);
      setTotalPages(Math.max(1, Math.ceil((response?.length || 0) / transactionsPerPage)));
    } catch (error) {
      showError(error.message);
      setTransactions([]);
    } finally {
      setIsLoadingTransactions(false);
    }
  }, [showError, transactionsPerPage]);

  const applyFilters = useCallback(() => {
    let filtered = [...transactions];

    // Filtre par date
    if (filters.dateFrom) {
      const fromDate = new Date(filters.dateFrom);
      filtered = filtered.filter(t => new Date(t.createdAt) >= fromDate);
    }

    if (filters.dateTo) {
      const toDate = new Date(filters.dateTo);
      filtered = filtered.filter(t => new Date(t.createdAt) <= toDate);
    }

    // Filtre par type
    if (filters.transactionType) {
      filtered = filtered.filter(t => t.transactionType === filters.transactionType);
    }

    // Filtre par montant
    if (filters.amountMin) {
      filtered = filtered.filter(t => Math.abs(t.amount) >= parseFloat(filters.amountMin));
    }

    if (filters.amountMax) {
      filtered = filtered.filter(t => Math.abs(t.amount) <= parseFloat(filters.amountMax));
    }

    setFilteredTransactions(filtered);
  }, [transactions, filters]);

  useEffect(() => {
    loadBankAccounts();
  }, [loadBankAccounts]);

  useEffect(() => {
    if (selectedAccount) {
      loadTransactions(selectedAccount.rib, currentPage);
    }
  }, [selectedAccount, currentPage, loadTransactions]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      dateFrom: '',
      dateTo: '',
      transactionType: '',
      amountMin: '',
      amountMax: ''
    });
  };

  const exportToCSV = () => {
    if (filteredTransactions.length === 0) {
      showError('Aucune transaction à exporter');
      return;
    }

    const headers = ['Date', 'Description', 'Type', 'Montant (MAD)'];
    const csvData = filteredTransactions.map(transaction => [
      new Date(transaction.createdAt).toLocaleDateString('fr-FR'),
      transaction.description || 'Transaction bancaire',
      transaction.transactionType === 'CREDIT' ? 'Crédit' : 'Débit',
      (transaction.transactionType === 'CREDIT' ? '+' : '-') + Math.abs(transaction.amount || 0).toFixed(2)
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `transactions_${selectedAccount?.rib}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoadingAccounts) {
    return <Loading message="Chargement de vos comptes..." />;
  }

  return (
    <div className="container-fluid">
      {/* Header Premium */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card border-0 overflow-hidden" style={{
            background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #1e3a5f 100%)',
            borderRadius: '20px',
            boxShadow: '0 10px 40px rgba(30, 58, 95, 0.3)'
          }}>
            <div className="card-body p-4">
              <div className="row align-items-center">
                <div className="col-md-7">
                  <div className="d-flex align-items-center">
                    <div className="d-flex align-items-center justify-content-center rounded-circle me-3" style={{
                      width: '55px',
                      height: '55px',
                      background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                      boxShadow: '0 4px 15px rgba(139, 92, 246, 0.4)'
                    }}>
                      <i className="fas fa-history text-white" style={{ fontSize: '1.5rem' }}></i>
                    </div>
                    <div className="text-white">
                      <h2 className="mb-0 fw-bold">Historique des transactions</h2>
                      <p className="mb-0 opacity-75 small">Consultez et gérez vos opérations bancaires</p>
                    </div>
                  </div>
                </div>
                <div className="col-md-5 text-md-end mt-3 mt-md-0">
                  <div className="d-flex gap-2 justify-content-md-end">
                    <button
                      className="btn text-white px-4"
                      onClick={exportToCSV}
                      disabled={filteredTransactions.length === 0}
                      style={{
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        border: 'none',
                        borderRadius: '12px'
                      }}
                    >
                      <i className="fas fa-file-excel me-2"></i>
                      Exporter CSV
                    </button>
                    <button
                      className="btn px-4"
                      onClick={() => navigate('/client/dashboard')}
                      style={{
                        background: 'rgba(255,255,255,0.15)',
                        border: 'none',
                        borderRadius: '12px',
                        color: 'white'
                      }}
                    >
                      <i className="fas fa-chart-line me-2"></i>
                      Dashboard
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sélection de compte */}
      {accounts.length > 1 && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="card border-0" style={{ borderRadius: '16px' }}>
              <div className="card-body p-4">
                <h6 className="fw-bold mb-3">
                  <i className="fas fa-university me-2 text-muted"></i>
                  Sélectionner un compte
                </h6>
                <div className="row g-3">
                  {accounts.map((account) => (
                    <div key={account.rib} className="col-lg-4 col-md-6">
                      <div
                        className="p-3 rounded-3"
                        onClick={() => setSelectedAccount(account)}
                        style={{
                          cursor: 'pointer',
                          border: selectedAccount?.rib === account.rib ? '2px solid #1e3a5f' : '2px solid #e2e8f0',
                          background: selectedAccount?.rib === account.rib ? 'linear-gradient(135deg, rgba(30, 58, 95, 0.05) 0%, rgba(45, 90, 135, 0.05) 100%)' : 'white',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <code className="small" style={{ color: '#1e3a5f', background: '#f1f5f9', padding: '0.25rem 0.5rem', borderRadius: '6px' }}>{account.rib}</code>
                            <br />
                            <strong className="mt-2 d-block" style={{ color: account.amount >= 0 ? '#10b981' : '#ef4444', fontSize: '1.1rem' }}>
                              {account.amount?.toLocaleString('fr-FR', {
                                style: 'currency',
                                currency: 'MAD'
                              })}
                            </strong>
                          </div>
                          <span className="badge px-3 py-2" style={{
                            background: account.accountStatus === 'OPENED'
                              ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                              : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                            borderRadius: '20px'
                          }}>
                            {account.accountStatus === 'OPENED' ? 'Ouvert' : account.accountStatus}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filtres Premium */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card border-0" style={{ borderRadius: '16px' }}>
            <div className="card-header bg-transparent border-0 py-3 px-4">
              <div className="d-flex align-items-center">
                <div className="d-flex align-items-center justify-content-center rounded me-3" style={{
                  width: '36px',
                  height: '36px',
                  background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                  borderRadius: '10px'
                }}>
                  <i className="fas fa-filter text-white" style={{ fontSize: '0.9rem' }}></i>
                </div>
                <h6 className="mb-0 fw-bold">Filtres de recherche</h6>
              </div>
            </div>
            <div className="card-body p-4">
              <div className="row g-3">
                <div className="col-lg-2 col-md-4">
                  <label className="form-label fw-semibold small">Date de début</label>
                  <input
                    type="date"
                    className="form-control"
                    value={filters.dateFrom}
                    onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                    style={{ borderRadius: '10px' }}
                  />
                </div>
                <div className="col-lg-2 col-md-4">
                  <label className="form-label fw-semibold small">Date de fin</label>
                  <input
                    type="date"
                    className="form-control"
                    value={filters.dateTo}
                    onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                    style={{ borderRadius: '10px' }}
                  />
                </div>
                <div className="col-lg-2 col-md-4">
                  <label className="form-label fw-semibold small">Type</label>
                  <select
                    className="form-select"
                    value={filters.transactionType}
                    onChange={(e) => handleFilterChange('transactionType', e.target.value)}
                    style={{ borderRadius: '10px' }}
                  >
                    <option value="">Tous</option>
                    <option value="CREDIT">✅ Crédit</option>
                    <option value="DEBIT">📤 Débit</option>
                  </select>
                </div>
                <div className="col-lg-2 col-md-4">
                  <label className="form-label fw-semibold small">Montant min</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      placeholder="0.00"
                      value={filters.amountMin}
                      onChange={(e) => handleFilterChange('amountMin', e.target.value)}
                      style={{ borderRadius: '10px 0 0 10px' }}
                    />
                    <span className="input-group-text" style={{ borderRadius: '0 10px 10px 0', fontSize: '0.8rem' }}>MAD</span>
                  </div>
                </div>
                <div className="col-lg-2 col-md-4">
                  <label className="form-label fw-semibold small">Montant max</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      placeholder="0.00"
                      value={filters.amountMax}
                      onChange={(e) => handleFilterChange('amountMax', e.target.value)}
                      style={{ borderRadius: '10px 0 0 10px' }}
                    />
                    <span className="input-group-text" style={{ borderRadius: '0 10px 10px 0', fontSize: '0.8rem' }}>MAD</span>
                  </div>
                </div>
                <div className="col-lg-2 col-md-4 d-flex align-items-end">
                  <button
                    type="button"
                    className="btn w-100"
                    onClick={clearFilters}
                    style={{
                      background: '#f1f5f9',
                      border: 'none',
                      borderRadius: '10px',
                      color: '#64748b'
                    }}
                  >
                    <i className="fas fa-times me-1"></i>
                    Effacer
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Statistiques Premium */}
      {selectedAccount && (
        <div className="row mb-4 g-3">
          <div className="col-lg-3 col-md-6">
            <div className="card border-0 h-100" style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              borderRadius: '16px'
            }}>
              <div className="card-body p-4 text-center text-white">
                <div className="rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center" style={{
                  width: '50px',
                  height: '50px',
                  background: 'rgba(255,255,255,0.2)'
                }}>
                  <i className="fas fa-list-alt"></i>
                </div>
                <small className="opacity-75">Total transactions</small>
                <h3 className="mb-0 fw-bold">{filteredTransactions.length}</h3>
              </div>
            </div>
          </div>
          <div className="col-lg-3 col-md-6">
            <div className="card border-0 h-100" style={{
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              borderRadius: '16px'
            }}>
              <div className="card-body p-4 text-center text-white">
                <div className="rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center" style={{
                  width: '50px',
                  height: '50px',
                  background: 'rgba(255,255,255,0.2)'
                }}>
                  <i className="fas fa-arrow-down"></i>
                </div>
                <small className="opacity-75">Crédits</small>
                <h3 className="mb-0 fw-bold">{filteredTransactions.filter(t => t.transactionType === 'CREDIT').length}</h3>
              </div>
            </div>
          </div>
          <div className="col-lg-3 col-md-6">
            <div className="card border-0 h-100" style={{
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              borderRadius: '16px'
            }}>
              <div className="card-body p-4 text-center text-white">
                <div className="rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center" style={{
                  width: '50px',
                  height: '50px',
                  background: 'rgba(255,255,255,0.2)'
                }}>
                  <i className="fas fa-arrow-up"></i>
                </div>
                <small className="opacity-75">Débits</small>
                <h3 className="mb-0 fw-bold">{filteredTransactions.filter(t => t.transactionType === 'DEBIT').length}</h3>
              </div>
            </div>
          </div>
          <div className="col-lg-3 col-md-6">
            <div className="card border-0 h-100" style={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
              borderRadius: '16px'
            }}>
              <div className="card-body p-4 text-center text-white">
                <div className="rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center" style={{
                  width: '50px',
                  height: '50px',
                  background: 'rgba(255,255,255,0.2)'
                }}>
                  <i className="fas fa-balance-scale"></i>
                </div>
                <small className="opacity-75">Solde actuel</small>
                <h3 className="mb-0 fw-bold">
                  {selectedAccount.amount?.toLocaleString('fr-FR', {
                    style: 'currency',
                    currency: 'MAD'
                  })}
                </h3>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tableau des transactions */}
      <div className="row">
        <div className="col-12">
          <div className="card border-0" style={{ borderRadius: '20px' }}>
            <div className="card-header bg-transparent border-0 py-3 px-4">
              <div className="d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center">
                  <div className="d-flex align-items-center justify-content-center rounded me-3" style={{
                    width: '36px',
                    height: '36px',
                    background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
                    borderRadius: '10px'
                  }}>
                    <i className="fas fa-receipt text-white" style={{ fontSize: '0.9rem' }}></i>
                  </div>
                  <div>
                    <h6 className="mb-0 fw-bold">Transactions</h6>
                    {selectedAccount && (
                      <small className="text-muted">{selectedAccount.rib}</small>
                    )}
                  </div>
                </div>
                <span className="badge px-3 py-2" style={{
                  background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
                  borderRadius: '20px'
                }}>
                  {filteredTransactions.length} résultat(s)
                </span>
              </div>
            </div>
            <div className="card-body p-4">
              <TransactionTable
                transactions={filteredTransactions}
                isLoading={isLoadingTransactions}
                emptyMessage="Aucune transaction trouvée avec ces filtres"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="row mt-4">
          <div className="col-12">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionsHistory;
