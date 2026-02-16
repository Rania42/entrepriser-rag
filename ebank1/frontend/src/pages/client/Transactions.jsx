import React, { useState, useEffect } from 'react';
import transactionApi from '../../api/transactionApi';
import TransactionTable from '../../components/TransactionTable';
import Pagination from '../../components/Pagination';
import { useAuth } from '../../context/AuthContext';
import { useToasts } from '../../components/Toasts';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [filters, setFilters] = useState({
    rib: '',
    fromDate: '',
    toDate: '',
    transactionType: ''
  });

  const transactionsPerPage = 20;
  const { showError } = useToasts();
  const { user } = useAuth();

  useEffect(() => {
    loadTransactions();
  }, [currentPage, filters]);

  const loadTransactions = async () => {
    setIsLoading(true);
    try {
      const requestData = {
        ...filters,
        page: currentPage - 1,
        size: transactionsPerPage
      };

      const response = await transactionApi.getTransactionsList(requestData);

      if (Array.isArray(response)) {
        setTransactions(response);
        setTotalTransactions(response.length);
        setTotalPages(Math.ceil(response.length / transactionsPerPage));
      } else if (response.content) {
        setTransactions(response.content);
        setTotalTransactions(response.totalElements || response.content.length);
        setTotalPages(response.totalPages || 1);
      } else {
        setTransactions([]);
        setTotalTransactions(0);
        setTotalPages(1);
      }
    } catch (error) {
      showError('Erreur lors du chargement des transactions');
      setTransactions([]);
      console.error('Error loading transactions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setFilters({
      rib: '',
      fromDate: '',
      toDate: '',
      transactionType: ''
    });
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          {/* Header Premium */}
          <div className="card border-0 mb-4 overflow-hidden" style={{
            background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
            borderRadius: '20px',
            boxShadow: '0 10px 40px rgba(30, 58, 95, 0.3)'
          }}>
            <div className="card-body p-4">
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
                  <h3 className="mb-0 fw-bold">Historique des transactions</h3>
                  <p className="mb-0 opacity-75 small">Consultez vos opérations bancaires</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0" style={{ borderRadius: '20px' }}>
            <div className="card-body p-4">
              {/* Filters Premium */}
              <div className="row mb-4 g-3">
                <div className="col-lg-3 col-md-6">
                  <label htmlFor="rib" className="form-label fw-semibold small">
                    <i className="fas fa-credit-card me-1 text-muted"></i>RIB
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="rib"
                    name="rib"
                    value={filters.rib}
                    onChange={handleFilterChange}
                    placeholder="Filtrer par RIB"
                    style={{ borderRadius: '10px' }}
                  />
                </div>
                <div className="col-lg-2 col-md-6">
                  <label htmlFor="transactionType" className="form-label fw-semibold small">
                    <i className="fas fa-tag me-1 text-muted"></i>Type
                  </label>
                  <select
                    className="form-select"
                    id="transactionType"
                    name="transactionType"
                    value={filters.transactionType}
                    onChange={handleFilterChange}
                    style={{ borderRadius: '10px' }}
                  >
                    <option value="">Tous les types</option>
                    <option value="CREDIT">✅ Crédit</option>
                    <option value="DEBIT">📤 Débit</option>
                  </select>
                </div>
                <div className="col-lg-2 col-md-6">
                  <label htmlFor="fromDate" className="form-label fw-semibold small">
                    <i className="fas fa-calendar me-1 text-muted"></i>Du
                  </label>
                  <input
                    type="date"
                    className="form-control"
                    id="fromDate"
                    name="fromDate"
                    value={filters.fromDate}
                    onChange={handleFilterChange}
                    style={{ borderRadius: '10px' }}
                  />
                </div>
                <div className="col-lg-2 col-md-6">
                  <label htmlFor="toDate" className="form-label fw-semibold small">
                    <i className="fas fa-calendar-alt me-1 text-muted"></i>Au
                  </label>
                  <input
                    type="date"
                    className="form-control"
                    id="toDate"
                    name="toDate"
                    value={filters.toDate}
                    onChange={handleFilterChange}
                    style={{ borderRadius: '10px' }}
                  />
                </div>
                <div className="col-lg-3 col-md-12 d-flex align-items-end">
                  <button
                    type="button"
                    className="btn w-100"
                    onClick={handleResetFilters}
                    style={{
                      background: '#f1f5f9',
                      border: 'none',
                      borderRadius: '10px',
                      color: '#64748b',
                      padding: '0.6rem'
                    }}
                  >
                    <i className="fas fa-undo me-2"></i>
                    Réinitialiser
                  </button>
                </div>
              </div>

              {/* Results */}
              <div className="d-flex justify-content-between align-items-center mb-4 pb-3" style={{ borderBottom: '1px solid #e2e8f0' }}>
                <h6 className="mb-0 fw-bold">
                  <i className="fas fa-list me-2 text-muted"></i>
                  {totalTransactions > 0 ? (
                    `${totalTransactions} transaction(s) trouvée(s)`
                  ) : (
                    'Aucune transaction'
                  )}
                </h6>
                <span className="badge px-3 py-2" style={{
                  background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
                  borderRadius: '20px'
                }}>
                  {totalTransactions}
                </span>
              </div>

              <TransactionTable
                transactions={transactions}
                isLoading={isLoading}
                emptyMessage="Aucune transaction trouvée avec ces critères"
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
    </div>
  );
};

export default Transactions;
