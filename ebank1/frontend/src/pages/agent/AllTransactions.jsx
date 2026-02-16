import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import adminApi from '../../api/adminApi';
import Loading from '../../components/Loading';
import Pagination from '../../components/Pagination';
import { useToasts } from '../../components/Toasts';

const AllTransactions = () => {
  const [searchParams] = useSearchParams();
  const customerFilter = searchParams.get('customer');

  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAccount, setSelectedAccount] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const { showError } = useToasts();
  const itemsPerPage = 15;

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Charger tous les comptes bancaires
      const accountsData = await adminApi.getAllBankAccounts();
      setAccounts(accountsData);

      // Charger toutes les transactions via le nouvel endpoint
      const allTransactions = await adminApi.getAllTransactions();

      // Mapper les transactions avec les informations des comptes
      const mappedTransactions = (allTransactions || []).map(t => ({
        ...t,
        accountRib: t.rib || '',
        dateOperation: t.createdAt,
        customerName: t.customerName || 'Client inconnu',
        customerIdentity: t.customerIdentity || ''
      }));

      // Trier par date décroissante
      mappedTransactions.sort((a, b) => new Date(b.dateOperation || b.createdAt) - new Date(a.dateOperation || a.createdAt));
      setTransactions(mappedTransactions);

    } catch (error) {
      console.error('Erreur chargement transactions:', error);
      showError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Filtrage
  const filteredTransactions = transactions.filter(transaction => {
    // Filtre par recherche (client, RIB, description)
    const matchesSearch = !searchTerm ||
      transaction.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.accountRib?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.customerIdentity?.toLowerCase().includes(searchTerm.toLowerCase());

    // Filtre par compte
    const matchesAccount = !selectedAccount || transaction.accountRib === selectedAccount;

    // Filtre par client (depuis URL)
    const matchesCustomer = !customerFilter ||
      transaction.customerIdentity?.toLowerCase() === customerFilter.toLowerCase();

    // Filtre par date
    const transactionDate = new Date(transaction.dateOperation);
    const matchesDateFrom = !dateFrom || transactionDate >= new Date(dateFrom);
    const matchesDateTo = !dateTo || transactionDate <= new Date(dateTo + 'T23:59:59');

    return matchesSearch && matchesAccount && matchesCustomer && matchesDateFrom && matchesDateTo;
  });

  // Pagination
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedTransactions = filteredTransactions.slice(startIndex, startIndex + itemsPerPage);

  // Statistiques
  const totalDebit = filteredTransactions
    .filter(t => t.transactionType === 'DEBIT')
    .reduce((sum, t) => sum + (t.amount || 0), 0);
  const totalCredit = filteredTransactions
    .filter(t => t.transactionType === 'CREDIT')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const handleReset = () => {
    setSearchTerm('');
    setSelectedAccount('');
    setDateFrom('');
    setDateTo('');
    setCurrentPage(1);
  };

  if (isLoading) {
    return <Loading message="Chargement des transactions..." />;
  }

  return (
    <div className="container-fluid py-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      {/* En-tête avec gradient */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card border-0 shadow-sm overflow-hidden">
            <div style={{
              background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #1e3a5f 100%)',
              padding: '1.5rem 2rem'
            }}>
              <div className="d-flex justify-content-between align-items-center">
                <div className="text-white">
                  <h2 className="mb-1 fw-bold">
                    <i className="fas fa-exchange-alt me-3"></i>
                    Toutes les Transactions
                  </h2>
                  <p className="mb-0 opacity-75">
                    <i className="fas fa-chart-bar me-2"></i>
                    Consulter et gérer toutes les transactions des clients
                    {customerFilter && (
                      <span className="badge bg-white text-primary ms-2 px-3">
                        <i className="fas fa-user me-1"></i>
                        Client: {customerFilter}
                      </span>
                    )}
                  </p>
                </div>
                <div className="d-none d-md-block">
                  <div className="bg-white bg-opacity-10 rounded-3 px-4 py-2">
                    <small className="text-white-50">Dernière mise à jour</small>
                    <div className="text-white fw-bold">
                      {new Date().toLocaleString('fr-FR', {
                        day: '2-digit', month: '2-digit', year: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cartes de statistiques avec design moderne */}
      <div className="row mb-4 g-3">
        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-sm h-100" style={{
            background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
            borderRadius: '16px'
          }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div className="text-white">
                  <p className="mb-1 opacity-75 text-uppercase small fw-semibold">Total Transactions</p>
                  <h2 className="mb-0 fw-bold">{filteredTransactions.length}</h2>
                  <small className="opacity-75">opérations enregistrées</small>
                </div>
                <div className="rounded-circle bg-white bg-opacity-25 p-3">
                  <i className="fas fa-list-ol fa-lg text-white"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-sm h-100" style={{
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            borderRadius: '16px'
          }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div className="text-white">
                  <p className="mb-1 opacity-75 text-uppercase small fw-semibold">Total Crédits</p>
                  <h2 className="mb-0 fw-bold">{totalCredit.toLocaleString('fr-FR')} <small className="fs-6">MAD</small></h2>
                  <small className="opacity-75">
                    <i className="fas fa-arrow-down me-1"></i>
                    Entrées de fonds
                  </small>
                </div>
                <div className="rounded-circle bg-white bg-opacity-25 p-3">
                  <i className="fas fa-arrow-down fa-lg text-white"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-sm h-100" style={{
            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
            borderRadius: '16px'
          }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div className="text-white">
                  <p className="mb-1 opacity-75 text-uppercase small fw-semibold">Total Débits</p>
                  <h2 className="mb-0 fw-bold">{totalDebit.toLocaleString('fr-FR')} <small className="fs-6">MAD</small></h2>
                  <small className="opacity-75">
                    <i className="fas fa-arrow-up me-1"></i>
                    Sorties de fonds
                  </small>
                </div>
                <div className="rounded-circle bg-white bg-opacity-25 p-3">
                  <i className="fas fa-arrow-up fa-lg text-white"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6">
          <div className="card border-0 shadow-sm h-100" style={{
            background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
            borderRadius: '16px'
          }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div className="text-white">
                  <p className="mb-1 opacity-75 text-uppercase small fw-semibold">Comptes Actifs</p>
                  <h2 className="mb-0 fw-bold">{accounts.length}</h2>
                  <small className="opacity-75">
                    <i className="fas fa-university me-1"></i>
                    comptes bancaires
                  </small>
                </div>
                <div className="rounded-circle bg-white bg-opacity-25 p-3">
                  <i className="fas fa-wallet fa-lg text-white"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filtres avec design amélioré */}
      <div className="card mb-4 border-0 shadow-sm" style={{ borderRadius: '16px' }}>
        <div className="card-header bg-white border-0 py-3 px-4" style={{ borderRadius: '16px 16px 0 0' }}>
          <div className="d-flex justify-content-between align-items-center">
            <h6 className="mb-0 fw-bold text-primary">
              <i className="fas fa-filter me-2"></i>
              Filtres de recherche
            </h6>
            <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2">
              {filteredTransactions.length} résultat(s)
            </span>
          </div>
        </div>
        <div className="card-body p-4">
          <div className="row g-3">
            <div className="col-lg-3 col-md-6">
              <label className="form-label small fw-semibold text-muted">
                <i className="fas fa-search me-1"></i>
                Recherche
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <i className="fas fa-search text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0 ps-0"
                  placeholder="Client, RIB, description..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  style={{ borderRadius: '0 8px 8px 0' }}
                />
              </div>
            </div>
            <div className="col-lg-3 col-md-6">
              <label className="form-label small fw-semibold text-muted">
                <i className="fas fa-university me-1"></i>
                Compte bancaire
              </label>
              <select
                className="form-select"
                value={selectedAccount}
                onChange={(e) => {
                  setSelectedAccount(e.target.value);
                  setCurrentPage(1);
                }}
                style={{ borderRadius: '8px' }}
              >
                <option value="">Tous les comptes</option>
                {accounts.map((account, index) => (
                  <option key={index} value={account.rib}>
                    {account.rib} - {account.customer?.firstname} {account.customer?.lastname}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-lg-2 col-md-6">
              <label className="form-label small fw-semibold text-muted">
                <i className="fas fa-calendar me-1"></i>
                Date début
              </label>
              <input
                type="date"
                className="form-control"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setCurrentPage(1);
                }}
                style={{ borderRadius: '8px' }}
              />
            </div>
            <div className="col-lg-2 col-md-6">
              <label className="form-label small fw-semibold text-muted">
                <i className="fas fa-calendar-alt me-1"></i>
                Date fin
              </label>
              <input
                type="date"
                className="form-control"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setCurrentPage(1);
                }}
                style={{ borderRadius: '8px' }}
              />
            </div>
            <div className="col-lg-2 col-md-12 d-flex align-items-end">
              <button
                className="btn btn-outline-secondary w-100"
                onClick={handleReset}
                style={{ borderRadius: '8px', padding: '0.6rem' }}
              >
                <i className="fas fa-undo me-2"></i>
                Réinitialiser
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Table des transactions avec design premium */}
      <div className="card border-0 shadow-sm" style={{ borderRadius: '16px' }}>
        <div className="card-body p-0">
          {paginatedTransactions.length === 0 ? (
            <div className="text-center py-5">
              <div className="mb-4">
                <div className="rounded-circle bg-light d-inline-flex align-items-center justify-content-center"
                     style={{ width: '100px', height: '100px' }}>
                  <i className="fas fa-exchange-alt text-muted" style={{ fontSize: '2.5rem' }}></i>
                </div>
              </div>
              <h5 className="text-muted fw-semibold">Aucune transaction trouvée</h5>
              <p className="text-muted mb-0">
                {searchTerm || selectedAccount || dateFrom || dateTo ?
                  'Essayez de modifier vos critères de recherche' :
                  'Il n\'y a pas encore de transactions enregistrées dans le système'}
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead style={{ backgroundColor: '#f1f5f9' }}>
                  <tr>
                    <th className="py-3 px-4 border-0 text-muted small fw-semibold">
                      <i className="fas fa-clock me-2"></i>DATE
                    </th>
                    <th className="py-3 px-4 border-0 text-muted small fw-semibold">
                      <i className="fas fa-user me-2"></i>CLIENT
                    </th>
                    <th className="py-3 px-4 border-0 text-muted small fw-semibold">
                      <i className="fas fa-credit-card me-2"></i>COMPTE (RIB)
                    </th>
                    <th className="py-3 px-4 border-0 text-muted small fw-semibold">
                      <i className="fas fa-tag me-2"></i>TYPE
                    </th>
                    <th className="py-3 px-4 border-0 text-muted small fw-semibold">
                      <i className="fas fa-info-circle me-2"></i>DESCRIPTION
                    </th>
                    <th className="py-3 px-4 border-0 text-muted small fw-semibold text-end">
                      <i className="fas fa-coins me-2"></i>MONTANT
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedTransactions.map((transaction, index) => (
                    <tr key={index} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td className="py-3 px-4">
                        <div className="d-flex align-items-center">
                          <div className="rounded bg-light p-2 me-2">
                            <i className="fas fa-calendar-day text-primary small"></i>
                          </div>
                          <small className="text-muted">
                            {transaction.dateOperation ?
                              new Date(transaction.dateOperation).toLocaleString('fr-FR', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              }) : '-'
                            }
                          </small>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="d-flex align-items-center">
                          <div className="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center me-2"
                               style={{ width: '36px', height: '36px' }}>
                            <span className="text-primary fw-bold small">
                              {transaction.customerName?.charAt(0)?.toUpperCase() || 'C'}
                            </span>
                          </div>
                          <div>
                            <div className="fw-semibold text-dark">{transaction.customerName}</div>
                            <small className="text-muted">{transaction.customerIdentity}</small>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <code className="bg-light text-primary px-2 py-1 rounded small">
                          {transaction.accountRib}
                        </code>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`badge px-3 py-2 ${
                          transaction.transactionType === 'CREDIT' 
                            ? 'bg-success bg-opacity-10 text-success' 
                            : 'bg-danger bg-opacity-10 text-danger'
                        }`} style={{ borderRadius: '20px' }}>
                          {transaction.transactionType === 'CREDIT' ? (
                            <><i className="fas fa-arrow-down me-1"></i>Crédit</>
                          ) : (
                            <><i className="fas fa-arrow-up me-1"></i>Débit</>
                          )}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <small className="text-muted">{transaction.description || '-'}</small>
                      </td>
                      <td className="py-3 px-4 text-end">
                        <span className={`fw-bold fs-6 ${
                          transaction.transactionType === 'CREDIT' ? 'text-success' : 'text-danger'
                        }`}>
                          {transaction.transactionType === 'CREDIT' ? '+' : '-'}
                          {(transaction.amount || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2 })}
                          <small className="ms-1 text-muted fw-normal">MAD</small>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination avec style amélioré */}
          {totalPages > 1 && (
            <div className="border-top p-3">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                itemsPerPage={itemsPerPage}
                totalItems={filteredTransactions.length}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AllTransactions;

