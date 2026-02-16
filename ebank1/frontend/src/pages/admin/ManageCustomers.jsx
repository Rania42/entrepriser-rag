import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import adminApi from '../../api/adminApi';
import Loading from '../../components/Loading';
import Pagination from '../../components/Pagination';
import { useToasts } from '../../components/Toasts';

const ManageCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const { showSuccess, showError } = useToasts();
  const itemsPerPage = 10;

  const loadCustomers = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await adminApi.getAllCustomers();
      setCustomers(response);
    } catch (error) {
      showError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const handleDeleteCustomer = async (customer) => {
    setSelectedCustomer(customer);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (selectedCustomer) {
      try {
        await adminApi.deleteCustomer(selectedCustomer.identityRef);
        showSuccess('Client supprimé avec succès');
        loadCustomers();
      } catch (error) {
        showError(error.message);
      } finally {
        setShowDeleteModal(false);
        setSelectedCustomer(null);
      }
    }
  };

  // Régénérer le mot de passe d'un client
  const handleRegeneratePassword = async (customer) => {
    if (!window.confirm(`Régénérer le mot de passe de ${customer.firstname} ${customer.lastname} ?\n\nUn nouveau mot de passe sera envoyé à : ${customer.username}`)) {
      return;
    }

    try {
      const response = await adminApi.regeneratePassword(customer.identityRef);
      showSuccess(response.message || 'Nouveau mot de passe envoyé par email');
    } catch (error) {
      showError(error.message);
    }
  };


  // Filtrage et pagination
  const filteredCustomers = customers.filter(customer =>
    customer.firstname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.lastname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.identityRef?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.username?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedCustomers = filteredCustomers.slice(startIndex, startIndex + itemsPerPage);

  if (isLoading) {
    return <Loading message="Chargement des clients..." />;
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
                      background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                      boxShadow: '0 4px 15px rgba(139, 92, 246, 0.4)'
                    }}>
                      <i className="fas fa-users text-white" style={{ fontSize: '1.5rem' }}></i>
                    </div>
                    <div className="text-white">
                      <h2 className="mb-0 fw-bold">Gestion des Clients</h2>
                      <p className="mb-0 opacity-75">Gérer tous les clients de la banque</p>
                    </div>
                  </div>
                </div>
                <div className="col-md-4 text-md-end mt-3 mt-md-0">
                  <Link to="/agent/add-customer" className="btn btn-lg text-white px-4" style={{
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 15px rgba(16, 185, 129, 0.4)'
                  }}>
                    <i className="fas fa-plus me-2"></i>
                    Nouveau Client
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recherche et filtres */}
      <div className="row mb-4">
        <div className="col-lg-6 col-md-8">
          <div className="input-group input-group-lg" style={{ borderRadius: '12px', overflow: 'hidden' }}>
            <span className="input-group-text bg-white border-end-0" style={{ borderRadius: '12px 0 0 12px' }}>
              <i className="fas fa-search text-muted"></i>
            </span>
            <input
              type="text"
              className="form-control border-start-0"
              placeholder="Rechercher par nom, prénom, identité ou email..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              style={{ borderRadius: '0 12px 12px 0' }}
            />
          </div>
        </div>
        <div className="col-lg-6 col-md-4 text-md-end mt-3 mt-md-0 d-flex align-items-center justify-content-md-end">
          <span className="badge px-4 py-3" style={{
            background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
            borderRadius: '20px',
            fontSize: '0.9rem'
          }}>
            <i className="fas fa-users me-2"></i>
            {filteredCustomers.length} client(s) trouvé(s)
          </span>
        </div>
      </div>

      {/* Table des clients */}
      <div className="card border-0" style={{ borderRadius: '20px' }}>
        <div className="card-body p-4">
          {paginatedCustomers.length === 0 ? (
            <div className="text-center py-5">
              <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-4" style={{
                width: '100px',
                height: '100px',
                background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)'
              }}>
                <i className="fas fa-users text-muted" style={{ fontSize: '2.5rem' }}></i>
              </div>
              <h5 className="text-muted mb-2">Aucun client trouvé</h5>
              <p className="text-muted">
                {searchTerm ? 'Essayez de modifier votre recherche' : 'Commencez par créer un nouveau client'}
              </p>
            </div>
          ) : (
            <div className="table-responsive" style={{ borderRadius: '12px', overflow: 'hidden' }}>
              <table className="table table-hover mb-0">
                <thead style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)' }}>
                  <tr>
                    <th className="text-white border-0 py-3 px-4" style={{ fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <i className="fas fa-id-card me-2"></i>Identité
                    </th>
                    <th className="text-white border-0 py-3" style={{ fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <i className="fas fa-user me-2"></i>Nom Complet
                    </th>
                    <th className="text-white border-0 py-3" style={{ fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <i className="fas fa-envelope me-2"></i>Email
                    </th>
                    <th className="text-white border-0 py-3" style={{ fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <i className="fas fa-calendar me-2"></i>Date de Naissance
                    </th>
                    <th className="text-white border-0 py-3" style={{ fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <i className="fas fa-map-marker-alt me-2"></i>Adresse
                    </th>
                    <th className="text-white border-0 py-3 text-center" style={{ fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <i className="fas fa-cog me-2"></i>Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedCustomers.map((customer) => (
                    <tr key={customer.id || customer.identityRef} style={{ transition: 'all 0.2s ease' }}>
                      <td className="py-3 px-4 align-middle">
                        <span className="badge px-3 py-2 font-monospace" style={{
                          background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                          borderRadius: '8px',
                          letterSpacing: '1px'
                        }}>
                          {customer.identityRef}
                        </span>
                      </td>
                      <td className="py-3 align-middle">
                        <div className="d-flex align-items-center">
                          <div className="rounded-circle d-flex align-items-center justify-content-center me-3" style={{
                            width: '40px',
                            height: '40px',
                            background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)'
                          }}>
                            <i className="fas fa-user text-muted"></i>
                          </div>
                          <strong className="text-dark">{customer.firstname} {customer.lastname}</strong>
                        </div>
                      </td>
                      <td className="py-3 align-middle">
                        <small className="text-muted">
                          <i className="fas fa-envelope me-1"></i>
                          {customer.username}
                        </small>
                      </td>
                      <td className="py-3 align-middle">
                        <small className="text-muted">
                          {customer.birthDate ?
                            new Date(customer.birthDate).toLocaleDateString('fr-FR') :
                            '-'
                          }
                        </small>
                      </td>
                      <td className="py-3 align-middle">
                        <small className="text-muted" title={customer.address} style={{ maxWidth: '150px', display: 'inline-block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {customer.address || '-'}
                        </small>
                      </td>
                      <td className="py-3 text-center align-middle">
                        <div className="btn-group" role="group">
                          <Link
                            to={`/agent/customers/${customer.identityRef}`}
                            className="btn btn-sm d-flex align-items-center justify-content-center"
                            title="Consulter les détails"
                            style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '8px 0 0 8px',
                              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                              border: 'none',
                              color: 'white'
                            }}
                          >
                            <i className="fas fa-eye"></i>
                          </Link>
                          <Link
                            to={`/agent/customers/${customer.identityRef}?edit=true`}
                            className="btn btn-sm d-flex align-items-center justify-content-center"
                            title="Modifier"
                            style={{
                              width: '36px',
                              height: '36px',
                              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                              border: 'none',
                              color: 'white'
                            }}
                          >
                            <i className="fas fa-edit"></i>
                          </Link>
                          <button
                            className="btn btn-sm d-flex align-items-center justify-content-center"
                            onClick={() => handleRegeneratePassword(customer)}
                            title="Régénérer le mot de passe"
                            style={{
                              width: '36px',
                              height: '36px',
                              background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                              border: 'none',
                              color: 'white'
                            }}
                          >
                            <i className="fas fa-key"></i>
                          </button>
                          <button
                            className="btn btn-sm d-flex align-items-center justify-content-center"
                            onClick={() => handleDeleteCustomer(customer)}
                            title="Supprimer"
                            style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '0 8px 8px 0',
                              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                              border: 'none',
                              color: 'white'
                            }}
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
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
              totalItems={filteredCustomers.length}
            />
          )}
        </div>
      </div>

      {/* Modal de confirmation de suppression */}
      {showDeleteModal && selectedCustomer && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Confirmer la suppression</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowDeleteModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <p>Êtes-vous sûr de vouloir supprimer le client :</p>
                <div className="alert alert-warning">
                  <strong>{selectedCustomer.firstname} {selectedCustomer.lastname}</strong><br />
                  <small>Identité: {selectedCustomer.identityRef}</small><br />
                  <small>Email: {selectedCustomer.username}</small>
                </div>
                <p className="text-danger">
                  <i className="fas fa-exclamation-triangle me-2"></i>
                  Cette action est irréversible !
                </p>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowDeleteModal(false)}
                >
                  Annuler
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={confirmDelete}
                >
                  Supprimer définitivement
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageCustomers;
