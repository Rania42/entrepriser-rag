import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import adminApi from '../../api/adminApi';
import Loading from '../../components/Loading';
import Pagination from '../../components/Pagination';
import { useToasts } from '../../components/Toasts';

const ManageBankAccounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  // État pour le modal de changement de statut
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [isChangingStatus, setIsChangingStatus] = useState(false);

  const { showSuccess, showError } = useToasts();
  const itemsPerPage = 10;

  const loadAccounts = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await adminApi.getAllBankAccounts();
      setAccounts(response);
    } catch (error) {
      showError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MAD'
    }).format(amount || 0);
  };

  // Ouvrir le modal de changement de statut
  const openStatusModal = (account) => {
    setSelectedAccount(account);
    setNewStatus(account.accountStatus || 'OPENED');
    setShowStatusModal(true);
  };

  // Fermer le modal
  const closeStatusModal = () => {
    setShowStatusModal(false);
    setSelectedAccount(null);
    setNewStatus('');
  };

  // Changer le statut du compte
  const handleChangeStatus = async () => {
    if (!selectedAccount || !newStatus) return;

    setIsChangingStatus(true);
    try {
      await adminApi.changeAccountStatus(selectedAccount.rib, newStatus);

      const statusMessages = {
        'OPENED': 'Le compte a été ouvert avec succès. Toutes les opérations sont maintenant autorisées.',
        'BLOCKED': 'Le compte a été bloqué. Les virements sont désormais interdits.',
        'CLOSED': 'Le compte a été clôturé définitivement.'
      };

      showSuccess(statusMessages[newStatus] || 'Statut mis à jour avec succès');
      closeStatusModal();
      loadAccounts(); // Recharger la liste
    } catch (error) {
      showError(error.message);
    } finally {
      setIsChangingStatus(false);
    }
  };

  // Obtenir la couleur du badge selon le statut
  const getStatusBadge = (status) => {
    switch (status) {
      case 'OPENED':
        return { color: 'bg-success', icon: 'fa-check-circle', label: 'Ouvert' };
      case 'BLOCKED':
        return { color: 'bg-danger', icon: 'fa-ban', label: 'Bloqué' };
      case 'CLOSED':
        return { color: 'bg-secondary', icon: 'fa-times-circle', label: 'Clôturé' };
      default:
        return { color: 'bg-success', icon: 'fa-check-circle', label: 'Ouvert' };
    }
  };

  // Filtrage
  const filteredAccounts = accounts.filter(account => {
    const matchesSearch = !searchTerm ||
      account.rib?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.customer?.firstname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.customer?.lastname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.customer?.identityRef?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = !statusFilter || account.accountStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredAccounts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedAccounts = filteredAccounts.slice(startIndex, startIndex + itemsPerPage);

  // Statistiques
  const totalBalance = filteredAccounts.reduce((sum, acc) => sum + (acc.amount || 0), 0);
  const openedAccounts = filteredAccounts.filter(acc => acc.accountStatus === 'OPENED').length;
  const blockedAccounts = filteredAccounts.filter(acc => acc.accountStatus === 'BLOCKED').length;

  if (isLoading) {
    return <Loading message="Chargement des comptes bancaires..." />;
  }

  return (
    <div className="container-fluid">
      {/* En-tête Premium */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card border-0 overflow-hidden" style={{
            background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #1e3a5f 100%)',
            borderRadius: '20px',
            boxShadow: '0 10px 40px rgba(30, 58, 95, 0.3)'
          }}>
            <div className="card-body p-4">
              <div className="row align-items-center">
                <div className="col-md-8">
                  <div className="d-flex align-items-center">
                    <div className="d-flex align-items-center justify-content-center rounded-circle me-3" style={{
                      width: '55px',
                      height: '55px',
                      background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                      boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)'
                    }}>
                      <i className="fas fa-wallet text-white" style={{ fontSize: '1.5rem' }}></i>
                    </div>
                    <div className="text-white">
                      <h2 className="mb-0 fw-bold">Gestion des Comptes Bancaires</h2>
                      <p className="mb-0 opacity-75">Gérer tous les comptes de la banque</p>
                    </div>
                  </div>
                </div>
                <div className="col-md-4 text-md-end mt-3 mt-md-0">
                  <Link to="/agent/add-bank-account" className="btn btn-lg text-white px-4" style={{
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 15px rgba(16, 185, 129, 0.4)'
                  }}>
                    <i className="fas fa-plus me-2"></i>
                    Nouveau Compte
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cartes de statistiques Premium */}
      <div className="row mb-4 g-3">
        <div className="col-lg-3 col-md-6">
          <div className="card border-0 h-100" style={{
            background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
            borderRadius: '16px',
            boxShadow: '0 10px 30px rgba(59, 130, 246, 0.3)'
          }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div className="text-white">
                  <p className="mb-1 opacity-75 text-uppercase small fw-semibold">Total Comptes</p>
                  <h2 className="mb-0 fw-bold">{filteredAccounts.length}</h2>
                </div>
                <div className="rounded-circle bg-white bg-opacity-25 p-3">
                  <i className="fas fa-wallet fa-lg text-white"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6">
          <div className="card border-0 h-100" style={{
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            borderRadius: '16px',
            boxShadow: '0 10px 30px rgba(16, 185, 129, 0.3)'
          }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div className="text-white">
                  <p className="mb-1 opacity-75 text-uppercase small fw-semibold">Comptes Ouverts</p>
                  <h2 className="mb-0 fw-bold">{openedAccounts}</h2>
                </div>
                <div className="rounded-circle bg-white bg-opacity-25 p-3">
                  <i className="fas fa-check-circle fa-lg text-white"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6">
          <div className="card border-0 h-100" style={{
            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
            borderRadius: '16px',
            boxShadow: '0 10px 30px rgba(239, 68, 68, 0.3)'
          }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div className="text-white">
                  <p className="mb-1 opacity-75 text-uppercase small fw-semibold">Comptes Bloqués</p>
                  <h2 className="mb-0 fw-bold">{blockedAccounts}</h2>
                </div>
                <div className="rounded-circle bg-white bg-opacity-25 p-3">
                  <i className="fas fa-ban fa-lg text-white"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-3 col-md-6">
          <div className="card border-0 h-100" style={{
            background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
            borderRadius: '16px',
            boxShadow: '0 10px 30px rgba(245, 158, 11, 0.3)'
          }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div className="text-white">
                  <p className="mb-1 opacity-75 text-uppercase small fw-semibold">Solde Total</p>
                  <h2 className="mb-0 fw-bold" style={{ fontSize: '1.3rem' }}>{formatAmount(totalBalance)}</h2>
                </div>
                <div className="rounded-circle bg-white bg-opacity-25 p-3">
                  <i className="fas fa-coins fa-lg text-white"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filtres Premium */}
      <div className="row mb-4">
        <div className="col-lg-5 col-md-6 mb-3 mb-lg-0">
          <div className="input-group input-group-lg" style={{ borderRadius: '12px', overflow: 'hidden' }}>
            <span className="input-group-text bg-white border-end-0" style={{ borderRadius: '12px 0 0 12px' }}>
              <i className="fas fa-search text-muted"></i>
            </span>
            <input
              type="text"
              className="form-control border-start-0"
              placeholder="Rechercher par RIB, client, identité..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              style={{ borderRadius: '0 12px 12px 0' }}
            />
          </div>
        </div>
        <div className="col-lg-3 col-md-4 mb-3 mb-lg-0">
          <select
            className="form-select form-select-lg"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            style={{ borderRadius: '12px' }}
          >
            <option value="">Tous les statuts</option>
            <option value="OPENED">🟢 Ouvert</option>
            <option value="BLOCKED">🔴 Bloqué</option>
            <option value="CLOSED">⚫ Clôturé</option>
          </select>
        </div>
        <div className="col-lg-4 col-md-2 text-md-end d-flex align-items-center justify-content-md-end">
          <span className="badge px-4 py-3" style={{
            background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
            borderRadius: '20px',
            fontSize: '0.9rem'
          }}>
            {filteredAccounts.length} compte(s)
          </span>
        </div>
      </div>

      {/* Table des comptes Premium */}
      <div className="card border-0" style={{ borderRadius: '20px' }}>
        <div className="card-body p-4">
          {paginatedAccounts.length === 0 ? (
            <div className="text-center py-5">
              <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-4" style={{
                width: '100px',
                height: '100px',
                background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)'
              }}>
                <i className="fas fa-wallet text-muted" style={{ fontSize: '2.5rem' }}></i>
              </div>
              <h5 className="text-muted mb-2">Aucun compte trouvé</h5>
              <p className="text-muted">
                {searchTerm || statusFilter ? 'Essayez de modifier vos filtres' : 'Commencez par créer un nouveau compte'}
              </p>
            </div>
          ) : (
            <div className="table-responsive" style={{ borderRadius: '12px', overflow: 'hidden' }}>
              <table className="table table-hover mb-0">
                <thead style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)' }}>
                  <tr>
                    <th className="text-white border-0 py-3 px-4" style={{ fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <i className="fas fa-credit-card me-2"></i>RIB
                    </th>
                    <th className="text-white border-0 py-3" style={{ fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <i className="fas fa-user me-2"></i>Client
                    </th>
                    <th className="text-white border-0 py-3" style={{ fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <i className="fas fa-toggle-on me-2"></i>Statut
                    </th>
                    <th className="text-white border-0 py-3 text-end" style={{ fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <i className="fas fa-coins me-2"></i>Solde
                    </th>
                    <th className="text-white border-0 py-3 text-center" style={{ fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <i className="fas fa-cog me-2"></i>Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedAccounts.map((account, index) => {
                    const statusInfo = getStatusBadge(account.accountStatus);
                    return (
                      <tr key={index} style={{ transition: 'all 0.2s ease' }}>
                        <td className="py-3 px-4 align-middle">
                          <code className="fw-bold" style={{
                            color: '#1e3a5f',
                            background: '#f1f5f9',
                            padding: '0.5rem 0.75rem',
                            borderRadius: '8px',
                            letterSpacing: '0.5px'
                          }}>
                            {account.rib}
                          </code>
                        </td>
                        <td className="py-3 align-middle">
                          {account.customer ? (
                            <div className="d-flex align-items-center">
                              <div className="rounded-circle d-flex align-items-center justify-content-center me-3" style={{
                                width: '40px',
                                height: '40px',
                                background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)'
                              }}>
                                <i className="fas fa-user text-muted"></i>
                              </div>
                              <div>
                                <strong className="text-dark">{account.customer.firstname} {account.customer.lastname}</strong>
                                <br />
                                <span className="badge bg-secondary" style={{ fontSize: '0.7rem' }}>{account.customer.identityRef}</span>
                              </div>
                            </div>
                          ) : (
                            <span className="text-muted">-</span>
                          )}
                        </td>
                        <td className="py-3 align-middle">
                          <span className="badge px-3 py-2" style={{
                            background: account.accountStatus === 'OPENED'
                              ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                              : account.accountStatus === 'BLOCKED'
                                ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                                : 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                            borderRadius: '20px'
                          }}>
                            <i className={`fas ${statusInfo.icon} me-1`}></i>
                            {statusInfo.label}
                          </span>
                        </td>
                        <td className="py-3 text-end align-middle">
                          <span className="fw-bold" style={{
                            fontSize: '1rem',
                            color: (account.amount || 0) >= 0 ? '#10b981' : '#ef4444'
                          }}>
                            {formatAmount(account.amount)}
                          </span>
                        </td>
                        <td className="py-3 text-center align-middle">
                          <div className="btn-group" role="group">
                            <button
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              onClick={() => openStatusModal(account)}
                              title="Changer le statut"
                              style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '8px 0 0 8px',
                                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                                border: 'none',
                                color: 'white'
                              }}
                            >
                              <i className="fas fa-exchange-alt"></i>
                            </button>
                            <Link
                              to={`/agent/customers/${account.customer?.identityRef}`}
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              title="Voir le client"
                              style={{
                                width: '36px',
                                height: '36px',
                                background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                                border: 'none',
                                color: 'white'
                              }}
                            >
                              <i className="fas fa-user"></i>
                            </Link>
                            <Link
                              to={`/agent/transactions?rib=${account.rib}`}
                              className="btn btn-sm d-flex align-items-center justify-content-center"
                              title="Voir les transactions"
                              style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '0 8px 8px 0',
                                background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                                border: 'none',
                                color: 'white'
                              }}
                            >
                              <i className="fas fa-history"></i>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              itemsPerPage={itemsPerPage}
              totalItems={filteredAccounts.length}
            />
          )}
        </div>
      </div>

      {/* Modal de changement de statut */}
      {showStatusModal && selectedAccount && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-primary text-white">
                <h5 className="modal-title">
                  <i className="fas fa-exchange-alt me-2"></i>
                  Changer le statut du compte
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={closeStatusModal}
                  disabled={isChangingStatus}
                ></button>
              </div>
              <div className="modal-body">
                {/* Informations du compte */}
                <div className="alert alert-info">
                  <div className="row">
                    <div className="col-6">
                      <small className="text-muted">RIB</small>
                      <div className="fw-bold font-monospace">{selectedAccount.rib}</div>
                    </div>
                    <div className="col-6 text-end">
                      <small className="text-muted">Solde actuel</small>
                      <div className="fw-bold">{formatAmount(selectedAccount.amount)}</div>
                    </div>
                  </div>
                  <hr />
                  <div>
                    <small className="text-muted">Titulaire</small>
                    <div className="fw-bold">
                      {selectedAccount.customer?.firstname} {selectedAccount.customer?.lastname}
                    </div>
                  </div>
                </div>

                {/* Sélection du nouveau statut */}
                <div className="mb-3">
                  <label className="form-label fw-bold">Nouveau statut</label>
                  <div className="d-flex flex-column gap-2">
                    {/* OPENED */}
                    <div
                      className={`card cursor-pointer ${newStatus === 'OPENED' ? 'border-success border-2' : ''}`}
                      onClick={() => setNewStatus('OPENED')}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="card-body py-2">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="accountStatus"
                            id="statusOpened"
                            checked={newStatus === 'OPENED'}
                            onChange={() => setNewStatus('OPENED')}
                          />
                          <label className="form-check-label w-100" htmlFor="statusOpened">
                            <span className="badge bg-success me-2">
                              <i className="fas fa-check-circle me-1"></i>
                              OUVERT
                            </span>
                            <small className="text-muted d-block mt-1">
                              ✅ Le compte peut effectuer toutes les opérations (virements, dépôts, retraits)
                            </small>
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* BLOCKED */}
                    <div
                      className={`card cursor-pointer ${newStatus === 'BLOCKED' ? 'border-danger border-2' : ''}`}
                      onClick={() => setNewStatus('BLOCKED')}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="card-body py-2">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="accountStatus"
                            id="statusBlocked"
                            checked={newStatus === 'BLOCKED'}
                            onChange={() => setNewStatus('BLOCKED')}
                          />
                          <label className="form-check-label w-100" htmlFor="statusBlocked">
                            <span className="badge bg-danger me-2">
                              <i className="fas fa-ban me-1"></i>
                              BLOQUÉ
                            </span>
                            <small className="text-muted d-block mt-1">
                              🚫 Le compte ne peut plus effectuer de virements (RG_11)
                            </small>
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* CLOSED */}
                    <div
                      className={`card cursor-pointer ${newStatus === 'CLOSED' ? 'border-secondary border-2' : ''}`}
                      onClick={() => setNewStatus('CLOSED')}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="card-body py-2">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="accountStatus"
                            id="statusClosed"
                            checked={newStatus === 'CLOSED'}
                            onChange={() => setNewStatus('CLOSED')}
                          />
                          <label className="form-check-label w-100" htmlFor="statusClosed">
                            <span className="badge bg-secondary me-2">
                              <i className="fas fa-times-circle me-1"></i>
                              CLÔTURÉ
                            </span>
                            <small className="text-muted d-block mt-1">
                              ⛔ Le compte est fermé définitivement. Le solde doit être à 0 MAD.
                            </small>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Avertissement pour clôture */}
                {newStatus === 'CLOSED' && selectedAccount.amount !== 0 && (
                  <div className="alert alert-warning">
                    <i className="fas fa-exclamation-triangle me-2"></i>
                    <strong>Attention :</strong> Le solde du compte est de {formatAmount(selectedAccount.amount)}.
                    Le compte ne peut être clôturé que si le solde est à 0 MAD.
                  </div>
                )}

                {/* Avertissement si déjà clôturé */}
                {selectedAccount.accountStatus === 'CLOSED' && (
                  <div className="alert alert-danger">
                    <i className="fas fa-times-circle me-2"></i>
                    <strong>Compte clôturé :</strong> Ce compte est définitivement fermé et ne peut pas être réouvert.
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={closeStatusModal}
                  disabled={isChangingStatus}
                >
                  <i className="fas fa-times me-2"></i>
                  Annuler
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleChangeStatus}
                  disabled={isChangingStatus || selectedAccount.accountStatus === 'CLOSED' || newStatus === selectedAccount.accountStatus}
                >
                  {isChangingStatus ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Modification...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-save me-2"></i>
                      Confirmer le changement
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageBankAccounts;

