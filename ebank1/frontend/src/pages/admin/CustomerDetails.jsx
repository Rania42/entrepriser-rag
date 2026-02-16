import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import adminApi from '../../api/adminApi';
import Loading from '../../components/Loading';
import { useToasts } from '../../components/Toasts';

const CustomerDetails = () => {
  const { identityRef } = useParams();
  const navigate = useNavigate();
  const { showSuccess, showError } = useToasts();

  const [customer, setCustomer] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    username: '',
    birthDate: '',
    address: ''
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isRegeneratingPassword, setIsRegeneratingPassword] = useState(false);

  const loadCustomerData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Charger les infos du client
      const customerData = await adminApi.getCustomerByIdentity(identityRef);
      setCustomer(customerData);
      setFormData({
        firstname: customerData.firstname || '',
        lastname: customerData.lastname || '',
        username: customerData.username || '',
        birthDate: customerData.birthDate || '',
        address: customerData.address || ''
      });

      // Charger les comptes du client
      try {
        const accountsData = await adminApi.getCustomerBankAccounts(identityRef);
        setAccounts(accountsData);
      } catch (err) {
        console.log('Pas de comptes trouvés pour ce client');
        setAccounts([]);
      }
    } catch (error) {
      showError(error.message);
      navigate('/agent/customers');
    } finally {
      setIsLoading(false);
    }
  }, [identityRef, showError, navigate]);

  useEffect(() => {
    loadCustomerData();
  }, [loadCustomerData]);

  // Fonction pour régénérer le mot de passe
  const handleRegeneratePassword = async () => {
    if (!window.confirm(`Êtes-vous sûr de vouloir régénérer le mot de passe de ${customer.firstname} ${customer.lastname} ?\n\nUn nouveau mot de passe sera envoyé à : ${customer.username}`)) {
      return;
    }

    setIsRegeneratingPassword(true);
    try {
      const response = await adminApi.regeneratePassword(identityRef);
      showSuccess(response.message || 'Nouveau mot de passe généré et envoyé par email');
    } catch (error) {
      showError(error.message);
    } finally {
      setIsRegeneratingPassword(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await adminApi.updateCustomer(identityRef, formData);
      showSuccess('Client modifié avec succès');
      setIsEditing(false);
      loadCustomerData();
    } catch (error) {
      showError(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      firstname: customer.firstname || '',
      lastname: customer.lastname || '',
      username: customer.username || '',
      birthDate: customer.birthDate || '',
      address: customer.address || ''
    });
    setIsEditing(false);
  };

  if (isLoading) {
    return <Loading message="Chargement des informations du client..." />;
  }

  if (!customer) {
    return (
      <div className="container mt-4">
        <div className="alert alert-warning">
          Client introuvable
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      {/* En-tête Premium */}
      <div className="row mb-4">
        <div className="col-12">
          <Link to="/agent/customers" className="btn mb-3 px-4" style={{
            background: '#f1f5f9',
            border: 'none',
            borderRadius: '12px',
            color: '#64748b'
          }}>
            <i className="fas fa-arrow-left me-2"></i>
            Retour à la liste
          </Link>

          <div className="card border-0 overflow-hidden" style={{
            background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #1e3a5f 100%)',
            borderRadius: '20px',
            boxShadow: '0 10px 40px rgba(30, 58, 95, 0.3)'
          }}>
            <div className="card-body p-4">
              <div className="row align-items-center">
                <div className="col-md-7">
                  <div className="d-flex align-items-center">
                    <div className="d-flex align-items-center justify-content-center rounded-circle me-4" style={{
                      width: '70px',
                      height: '70px',
                      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
                      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
                      fontSize: '1.5rem',
                      fontWeight: 'bold',
                      color: '#1e3a5f'
                    }}>
                      {customer.firstname?.charAt(0)}{customer.lastname?.charAt(0)}
                    </div>
                    <div className="text-white">
                      <h2 className="mb-1 fw-bold">{customer.firstname} {customer.lastname}</h2>
                      <div className="d-flex align-items-center gap-3">
                        <span className="badge px-3 py-2" style={{
                          background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                          borderRadius: '20px'
                        }}>
                          {customer.identityRef}
                        </span>
                        <small className="opacity-75">
                          <i className="fas fa-envelope me-1"></i>
                          {customer.username}
                        </small>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-md-5 text-md-end mt-3 mt-md-0">
                  {!isEditing ? (
                    <div className="d-flex gap-2 justify-content-md-end">
                      <button
                        className="btn text-white px-4"
                        onClick={handleRegeneratePassword}
                        disabled={isRegeneratingPassword}
                        title="Régénérer et envoyer un nouveau mot de passe"
                        style={{
                          background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                          border: 'none',
                          borderRadius: '12px'
                        }}
                      >
                        {isRegeneratingPassword ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Envoi...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-key me-2"></i>
                            Nouveau MDP
                          </>
                        )}
                      </button>
                      <button
                        className="btn text-white px-4"
                        onClick={() => setIsEditing(true)}
                        style={{
                          background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                          border: 'none',
                          borderRadius: '12px'
                        }}
                      >
                        <i className="fas fa-edit me-2"></i>
                        Modifier
                      </button>
                    </div>
                  ) : (
                    <div className="d-flex gap-2 justify-content-md-end">
                      <button
                        className="btn px-4"
                        onClick={handleCancel}
                        disabled={isSaving}
                        style={{
                          background: 'rgba(255,255,255,0.15)',
                          border: 'none',
                          borderRadius: '12px',
                          color: 'white'
                        }}
                      >
                        <i className="fas fa-times me-2"></i>
                        Annuler
                      </button>
                      <button
                        className="btn text-white px-4"
                        onClick={handleSave}
                        disabled={isSaving}
                        style={{
                          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                          border: 'none',
                          borderRadius: '12px'
                        }}
                      >
                        {isSaving ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Enregistrement...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-save me-2"></i>
                            Enregistrer
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Informations du client */}
        <div className="col-lg-6">
          <div className="card border-0 mb-4" style={{ borderRadius: '20px' }}>
            <div className="card-header bg-transparent border-0 py-3 px-4">
              <div className="d-flex align-items-center">
                <div className="d-flex align-items-center justify-content-center rounded me-3" style={{
                  width: '40px',
                  height: '40px',
                  background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                  borderRadius: '10px'
                }}>
                  <i className="fas fa-info-circle text-white"></i>
                </div>
                <h5 className="mb-0 fw-bold">Informations personnelles</h5>
              </div>
            </div>
            <div className="card-body p-4">
              {isEditing ? (
                // Mode édition
                <form>
                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      <i className="fas fa-user me-2 text-muted"></i>Prénom *
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-lg"
                      name="firstname"
                      value={formData.firstname}
                      onChange={handleChange}
                      style={{ borderRadius: '12px' }}
                    />
                  </div>
                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      <i className="fas fa-user me-2 text-muted"></i>Nom *
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-lg"
                      name="lastname"
                      value={formData.lastname}
                      onChange={handleChange}
                      style={{ borderRadius: '12px' }}
                    />
                  </div>
                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      <i className="fas fa-envelope me-2 text-muted"></i>Email *
                    </label>
                    <input
                      type="email"
                      className="form-control form-control-lg"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      style={{ borderRadius: '12px' }}
                    />
                  </div>
                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      <i className="fas fa-calendar me-2 text-muted"></i>Date de naissance *
                    </label>
                    <input
                      type="date"
                      className="form-control form-control-lg"
                      name="birthDate"
                      value={formData.birthDate}
                      onChange={handleChange}
                      style={{ borderRadius: '12px' }}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      <i className="fas fa-map-marker-alt me-2 text-muted"></i>Adresse *
                    </label>
                    <textarea
                      className="form-control"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      rows="3"
                      style={{ borderRadius: '12px' }}
                    />
                  </div>
                </form>
              ) : (
                // Mode affichage
                <div className="d-flex flex-column gap-3">
                  <div className="p-3 rounded-3" style={{ background: '#f8fafc' }}>
                    <small className="text-muted d-block mb-1">
                      <i className="fas fa-id-card me-2"></i>Identité
                    </small>
                    <strong className="fs-5" style={{ color: '#1e3a5f' }}>{customer.identityRef}</strong>
                  </div>
                  <div className="row g-3">
                    <div className="col-6">
                      <div className="p-3 rounded-3" style={{ background: '#f8fafc' }}>
                        <small className="text-muted d-block mb-1">
                          <i className="fas fa-user me-2"></i>Prénom
                        </small>
                        <strong>{customer.firstname}</strong>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="p-3 rounded-3" style={{ background: '#f8fafc' }}>
                        <small className="text-muted d-block mb-1">
                          <i className="fas fa-user me-2"></i>Nom
                        </small>
                        <strong>{customer.lastname}</strong>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 rounded-3" style={{ background: '#f8fafc' }}>
                    <small className="text-muted d-block mb-1">
                      <i className="fas fa-envelope me-2"></i>Email
                    </small>
                    <strong>{customer.username}</strong>
                  </div>
                  <div className="p-3 rounded-3" style={{ background: '#f8fafc' }}>
                    <small className="text-muted d-block mb-1">
                      <i className="fas fa-birthday-cake me-2"></i>Date de naissance
                    </small>
                    <strong>
                      {customer.birthDate ?
                        new Date(customer.birthDate).toLocaleDateString('fr-FR') :
                        '-'
                      }
                    </strong>
                  </div>
                  <div className="p-3 rounded-3" style={{ background: '#f8fafc' }}>
                    <small className="text-muted d-block mb-1">
                      <i className="fas fa-map-marker-alt me-2"></i>Adresse
                    </small>
                    <strong>{customer.address || '-'}</strong>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Comptes bancaires */}
        <div className="col-lg-6">
          <div className="card border-0 mb-4" style={{ borderRadius: '20px' }}>
            <div className="card-header bg-transparent border-0 py-3 px-4">
              <div className="d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center">
                  <div className="d-flex align-items-center justify-content-center rounded me-3" style={{
                    width: '40px',
                    height: '40px',
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    borderRadius: '10px'
                  }}>
                    <i className="fas fa-wallet text-white"></i>
                  </div>
                  <h5 className="mb-0 fw-bold">Comptes bancaires</h5>
                </div>
                <Link
                  to="/agent/add-bank-account"
                  className="btn btn-sm text-white px-3"
                  style={{
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    border: 'none',
                    borderRadius: '10px'
                  }}
                >
                  <i className="fas fa-plus me-1"></i>
                  Nouveau
                </Link>
              </div>
            </div>
            <div className="card-body p-4">
              {accounts.length === 0 ? (
                <div className="text-center py-5">
                  <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3" style={{
                    width: '70px',
                    height: '70px',
                    background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)'
                  }}>
                    <i className="fas fa-wallet text-muted" style={{ fontSize: '1.5rem' }}></i>
                  </div>
                  <p className="text-muted mb-0">Aucun compte bancaire</p>
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {accounts.map((account, index) => (
                    <div key={index} className="p-3 rounded-3" style={{
                      background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(5, 150, 105, 0.05) 100%)',
                      border: '1px solid rgba(16, 185, 129, 0.2)'
                    }}>
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <code className="fw-bold" style={{
                            color: '#1e3a5f',
                            background: '#f1f5f9',
                            padding: '0.35rem 0.5rem',
                            borderRadius: '6px',
                            fontSize: '0.85rem'
                          }}>{account.rib}</code>
                          <div className="mt-2">
                            <span className="badge px-3 py-2" style={{
                              background: account.accountStatus === 'CREATED' || account.accountStatus === 'OPENED'
                                ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                                : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                              borderRadius: '20px',
                              fontSize: '0.7rem'
                            }}>
                              {account.accountStatus === 'OPENED' ? 'OUVERT' : account.accountStatus || 'OUVERT'}
                            </span>
                          </div>
                        </div>
                        <div className="text-end">
                          <h4 className="mb-0 fw-bold" style={{ color: '#1e3a5f' }}>
                            {(account.amount || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} MAD
                          </h4>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Actions rapides */}
          <div className="card border-0" style={{ borderRadius: '20px' }}>
            <div className="card-header bg-transparent border-0 py-3 px-4">
              <div className="d-flex align-items-center">
                <div className="d-flex align-items-center justify-content-center rounded me-3" style={{
                  width: '40px',
                  height: '40px',
                  background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                  borderRadius: '10px'
                }}>
                  <i className="fas fa-bolt text-white"></i>
                </div>
                <h5 className="mb-0 fw-bold">Actions rapides</h5>
              </div>
            </div>
            <div className="card-body p-4">
              <div className="d-grid gap-3">
                <Link
                  to="/agent/add-bank-account"
                  className="btn btn-lg d-flex align-items-center justify-content-center"
                  style={{
                    background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(29, 78, 216, 0.1) 100%)',
                    border: '2px solid rgba(59, 130, 246, 0.2)',
                    borderRadius: '12px',
                    color: '#1d4ed8'
                  }}
                >
                  <i className="fas fa-plus-circle me-2"></i>
                  Créer un nouveau compte
                </Link>
                <Link
                  to={`/agent/transactions?customer=${identityRef}`}
                  className="btn btn-lg d-flex align-items-center justify-content-center"
                  style={{
                    background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(124, 58, 237, 0.1) 100%)',
                    border: '2px solid rgba(139, 92, 246, 0.2)',
                    borderRadius: '12px',
                    color: '#7c3aed'
                  }}
                >
                  <i className="fas fa-history me-2"></i>
                  Voir les transactions
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetails;

