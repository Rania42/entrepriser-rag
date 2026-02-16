import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import clientDashboardApi from '../../api/clientDashboardApi';
import { useAuth } from '../../context/AuthContext';
import { useToasts } from '../../components/Toasts';
import Loading from '../../components/Loading';

const ClientProfile = () => {
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const navigate = useNavigate();
  const { user } = useAuth();
  const { showSuccess, showError } = useToasts();

  const loadClientProfile = useCallback(async () => {
    setIsLoading(true);
    try {
      const profileData = await clientDashboardApi.getClientProfile();
      setProfile(profileData);
    } catch (error) {
      showError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    loadClientProfile();
  }, [loadClientProfile]);

  const handleDownloadStatement = async (accountRib) => {
    try {
      showSuccess('Génération du relevé en cours...');
      const response = await clientDashboardApi.generateAccountStatement(accountRib);

      if (response.success && response.filename) {
        await clientDashboardApi.downloadPdf(response.filename);
        showSuccess('Relevé téléchargé avec succès');
      } else if (response.error) {
        showError(response.error);
      } else {
        showError('Erreur lors de la génération du relevé');
      }
    } catch (error) {
      showError(error.message || 'Erreur lors de la génération du relevé');
    }
  };

  if (isLoading) {
    return <Loading />;
  }

  // Récupérer les initiales du client
  const getInitials = () => {
    const first = profile?.firstname?.charAt(0)?.toUpperCase() || '';
    const last = profile?.lastname?.charAt(0)?.toUpperCase() || '';
    return first + last || user?.charAt(0)?.toUpperCase() || 'U';
  };

  // Nom complet du client
  const fullName = profile?.firstname && profile?.lastname
    ? `${profile.firstname} ${profile.lastname}`
    : user;

  return (
    <div className="container-fluid">
      <div className="row">
        {/* Header Profile - Nouveau Design */}
        <div className="col-12">
          <div className="card mb-4 border-0 shadow-lg overflow-hidden">
            {/* Background gradient */}
            <div style={{
              background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 50%, #1e3c72 100%)',
              padding: '2rem',
              position: 'relative'
            }}>
              {/* Pattern overlay */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.05"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
                opacity: 0.5
              }}></div>

              <div className="row align-items-center position-relative">
                <div className="col-md-2 text-center text-md-start mb-3 mb-md-0">
                  <div className="d-inline-block position-relative">
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center shadow-lg"
                      style={{
                        width: '100px',
                        height: '100px',
                        fontSize: '32px',
                        fontWeight: 'bold',
                        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                        color: '#1e3c72',
                        border: '4px solid white'
                      }}
                    >
                      {getInitials()}
                    </div>
                    <span
                      className="position-absolute bottom-0 end-0 bg-success rounded-circle border border-white"
                      style={{width: '20px', height: '20px'}}
                      title="En ligne"
                    ></span>
                  </div>
                </div>
                <div className="col-md-6 text-center text-md-start text-white mb-3 mb-md-0">
                  <h2 className="mb-1 fw-bold">{fullName}</h2>
                  <p className="mb-2 opacity-75">
                    <i className="fas fa-crown me-2 text-warning"></i>
                    Client Finora Bank Premium
                  </p>
                  <div className="d-flex flex-wrap justify-content-center justify-content-md-start gap-3">
                    <span className="badge bg-white bg-opacity-25 px-3 py-2">
                      <i className="fas fa-credit-card me-2"></i>
                      {profile?.accountsCount || 0} compte(s)
                    </span>
                    <span className="badge bg-white bg-opacity-25 px-3 py-2">
                      <i className="fas fa-id-card me-2"></i>
                      {profile?.identityRef || 'N/A'}
                    </span>
                  </div>
                </div>
                <div className="col-md-4 text-center text-md-end text-white">
                  <div className="bg-white bg-opacity-10 rounded-3 p-3 d-inline-block">
                    <small className="d-block opacity-75">
                      <i className="fas fa-clock me-1"></i>
                      Dernière connexion
                    </small>
                    <strong className="d-block mt-1">
                      {new Date(profile?.lastLogin).toLocaleString('fr-FR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs - Design Premium */}
      <div className="row">
        <div className="col-12">
          <div className="card border-0 mb-4" style={{ borderRadius: '16px' }}>
            <div className="card-body p-2">
              <ul className="nav nav-pills nav-justified gap-2">
                <li className="nav-item">
                  <button
                    className={`nav-link d-flex align-items-center justify-content-center py-3 ${activeTab === 'overview' ? 'active' : ''}`}
                    onClick={() => setActiveTab('overview')}
                    style={{
                      borderRadius: '12px',
                      background: activeTab === 'overview'
                        ? 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)'
                        : 'transparent',
                      color: activeTab === 'overview' ? 'white' : '#64748b',
                      fontWeight: '600',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <i className="fas fa-chart-line me-2"></i>
                    Vue d'ensemble
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className={`nav-link d-flex align-items-center justify-content-center py-3 ${activeTab === 'accounts' ? 'active' : ''}`}
                    onClick={() => setActiveTab('accounts')}
                    style={{
                      borderRadius: '12px',
                      background: activeTab === 'accounts'
                        ? 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)'
                        : 'transparent',
                      color: activeTab === 'accounts' ? 'white' : '#64748b',
                      fontWeight: '600',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <i className="fas fa-university me-2"></i>
                    Mes comptes
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className={`nav-link d-flex align-items-center justify-content-center py-3 ${activeTab === 'documents' ? 'active' : ''}`}
                    onClick={() => setActiveTab('documents')}
                    style={{
                      borderRadius: '12px',
                      background: activeTab === 'documents'
                        ? 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)'
                        : 'transparent',
                      color: activeTab === 'documents' ? 'white' : '#64748b',
                      fontWeight: '600',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <i className="fas fa-file-pdf me-2"></i>
                    Documents
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className={`nav-link d-flex align-items-center justify-content-center py-3 ${activeTab === 'settings' ? 'active' : ''}`}
                    onClick={() => setActiveTab('settings')}
                    style={{
                      borderRadius: '12px',
                      background: activeTab === 'settings'
                        ? 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)'
                        : 'transparent',
                      color: activeTab === 'settings' ? 'white' : '#64748b',
                      fontWeight: '600',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <i className="fas fa-cogs me-2"></i>
                    Paramètres
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="row">
        <div className="col-12">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="row g-4">
              <div className="col-lg-4 col-md-6">
                <div className="card border-0 h-100" style={{
                  borderRadius: '20px',
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  boxShadow: '0 10px 30px rgba(16, 185, 129, 0.3)'
                }}>
                  <div className="card-body p-4 text-center text-white">
                    <div className="rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center" style={{
                      width: '60px',
                      height: '60px',
                      background: 'rgba(255,255,255,0.2)'
                    }}>
                      <i className="fas fa-wallet fa-lg"></i>
                    </div>
                    <h6 className="opacity-75 mb-2">Solde Total</h6>
                    <h2 className="fw-bold mb-0">
                      {profile?.accounts?.reduce((total, account) => total + (account.amount || 0), 0)?.toLocaleString('fr-FR', {
                        style: 'currency',
                        currency: 'MAD'
                      })}
                    </h2>
                  </div>
                </div>
              </div>

              <div className="col-lg-4 col-md-6">
                <div className="card border-0 h-100" style={{
                  borderRadius: '20px',
                  background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                  boxShadow: '0 10px 30px rgba(59, 130, 246, 0.3)'
                }}>
                  <div className="card-body p-4 text-center text-white">
                    <div className="rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center" style={{
                      width: '60px',
                      height: '60px',
                      background: 'rgba(255,255,255,0.2)'
                    }}>
                      <i className="fas fa-exchange-alt fa-lg"></i>
                    </div>
                    <h6 className="opacity-75 mb-2">Transactions</h6>
                    <button
                      className="btn btn-light fw-semibold mt-2 px-4"
                      onClick={() => navigate('/client/dashboard')}
                      style={{ borderRadius: '10px' }}
                    >
                      Voir l'historique
                    </button>
                  </div>
                </div>
              </div>

              <div className="col-lg-4 col-md-6">
                <div className="card border-0 h-100" style={{
                  borderRadius: '20px',
                  background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                  boxShadow: '0 10px 30px rgba(245, 158, 11, 0.3)'
                }}>
                  <div className="card-body p-4 text-center text-white">
                    <div className="rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center" style={{
                      width: '60px',
                      height: '60px',
                      background: 'rgba(255,255,255,0.2)'
                    }}>
                      <i className="fas fa-paper-plane fa-lg"></i>
                    </div>
                    <h6 className="opacity-75 mb-2">Nouveau Virement</h6>
                    <button
                      className="btn btn-light fw-semibold mt-2 px-4"
                      onClick={() => navigate('/client/new-transfer')}
                      style={{ borderRadius: '10px' }}
                    >
                      Effectuer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Accounts Tab */}
          {activeTab === 'accounts' && (
            <div className="row g-4">
              {profile?.accounts?.map((account, index) => (
                <div key={account.rib} className="col-lg-6">
                  <div className="card border-0 h-100" style={{ borderRadius: '20px' }}>
                    <div className="p-4" style={{
                      background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
                      borderRadius: '20px 20px 0 0'
                    }}>
                      <div className="d-flex justify-content-between align-items-center text-white">
                        <div className="d-flex align-items-center">
                          <div className="rounded-circle d-flex align-items-center justify-content-center me-3" style={{
                            width: '45px',
                            height: '45px',
                            background: 'rgba(255,255,255,0.2)'
                          }}>
                            <i className="fas fa-credit-card"></i>
                          </div>
                          <div>
                            <h6 className="mb-0 fw-bold">Compte Courant #{index + 1}</h6>
                            <small className="opacity-75">Finora Bank</small>
                          </div>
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
                    <div className="card-body p-4">
                      <div className="mb-4">
                        <small className="text-muted d-block mb-1">
                          <i className="fas fa-credit-card me-1"></i>RIB
                        </small>
                        <code className="fw-bold" style={{
                          color: '#1e3a5f',
                          background: '#f1f5f9',
                          padding: '0.5rem 0.75rem',
                          borderRadius: '8px',
                          display: 'inline-block',
                          letterSpacing: '0.5px'
                        }}>{account.rib}</code>
                      </div>

                      <div className="d-flex justify-content-between align-items-center pt-3" style={{ borderTop: '1px solid #e2e8f0' }}>
                        <div>
                          <small className="text-muted d-block">Solde disponible</small>
                          <h3 className="fw-bold mb-0" style={{ color: '#10b981' }}>
                            {account.amount?.toLocaleString('fr-FR', {
                              style: 'currency',
                              currency: 'MAD'
                            })}
                          </h3>
                        </div>
                        <button
                          className="btn text-white px-4"
                          onClick={() => handleDownloadStatement(account.rib)}
                          style={{
                            background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                            border: 'none',
                            borderRadius: '12px'
                          }}
                        >
                          <i className="fas fa-download me-2"></i>
                          Relevé
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Documents Tab */}
          {activeTab === 'documents' && (
            <div className="row">
              <div className="col-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white">
                    <h5 className="mb-0">
                      <i className="fas fa-folder-open me-2 text-primary"></i>
                      Centre de documents
                    </h5>
                  </div>
                  <div className="card-body">
                    <div className="row g-4">
                      {/* Reçus de transactions */}
                      <div className="col-md-4">
                        <div className="card h-100 border-primary border-opacity-25 hover-shadow">
                          <div className="card-body text-center p-4">
                            <div className="rounded-circle bg-primary bg-opacity-10 d-inline-flex align-items-center justify-content-center mb-3" style={{width: '60px', height: '60px'}}>
                              <i className="fas fa-file-invoice-dollar fa-2x text-primary"></i>
                            </div>
                            <h6 className="fw-bold">Reçus de transactions</h6>
                            <p className="text-muted small mb-3">Téléchargez vos justificatifs de virement</p>
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => navigate('/client/dashboard')}
                            >
                              <i className="fas fa-arrow-right me-1"></i>
                              Accéder
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Relevés de compte */}
                      <div className="col-md-4">
                        <div className="card h-100 border-info border-opacity-25">
                          <div className="card-body text-center p-4">
                            <div className="rounded-circle bg-info bg-opacity-10 d-inline-flex align-items-center justify-content-center mb-3" style={{width: '60px', height: '60px'}}>
                              <i className="fas fa-file-alt fa-2x text-info"></i>
                            </div>
                            <h6 className="fw-bold">Relevés de compte</h6>
                            <p className="text-muted small mb-3">Téléchargez vos relevés mensuels</p>
                            {profile?.accounts?.length > 0 ? (
                              <div className="dropdown">
                                <button
                                  className="btn btn-info btn-sm dropdown-toggle"
                                  type="button"
                                  data-bs-toggle="dropdown"
                                  aria-expanded="false"
                                >
                                  <i className="fas fa-download me-1"></i>
                                  Télécharger
                                </button>
                                <ul className="dropdown-menu">
                                  {profile.accounts.map((account, idx) => (
                                    <li key={account.rib}>
                                      <button
                                        className="dropdown-item"
                                        onClick={() => handleDownloadStatement(account.rib)}
                                      >
                                        <i className="fas fa-credit-card me-2"></i>
                                        Compte #{idx + 1} - {account.rib.substring(0, 8)}...
                                      </button>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ) : (
                              <span className="badge bg-secondary">Aucun compte</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Attestations */}
                      <div className="col-md-4">
                        <div className="card h-100 border-success border-opacity-25">
                          <div className="card-body text-center p-4">
                            <div className="rounded-circle bg-success bg-opacity-10 d-inline-flex align-items-center justify-content-center mb-3" style={{width: '60px', height: '60px'}}>
                              <i className="fas fa-certificate fa-2x text-success"></i>
                            </div>
                            <h6 className="fw-bold">Attestations</h6>
                            <p className="text-muted small mb-3">Documents officiels et certificats</p>
                            <div className="dropdown">
                              <button
                                className="btn btn-success btn-sm dropdown-toggle"
                                type="button"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                              >
                                <i className="fas fa-file-download me-1"></i>
                                Demander
                              </button>
                              <ul className="dropdown-menu">
                                <li>
                                  <button className="dropdown-item" onClick={() => showSuccess('Attestation de domiciliation en cours de génération...')}>
                                    <i className="fas fa-home me-2"></i>
                                    Attestation de domiciliation
                                  </button>
                                </li>
                                <li>
                                  <button className="dropdown-item" onClick={() => showSuccess('RIB en cours de génération...')}>
                                    <i className="fas fa-university me-2"></i>
                                    RIB officiel
                                  </button>
                                </li>
                                <li>
                                  <button className="dropdown-item" onClick={() => showSuccess('Attestation de solde en cours de génération...')}>
                                    <i className="fas fa-coins me-2"></i>
                                    Attestation de solde
                                  </button>
                                </li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Historique des documents */}
                    <div className="mt-4">
                      <h6 className="border-bottom pb-2 mb-3">
                        <i className="fas fa-history me-2"></i>
                        Documents récents
                      </h6>
                      <div className="table-responsive">
                        <table className="table table-hover">
                          <thead className="table-light">
                            <tr>
                              <th>Document</th>
                              <th>Date</th>
                              <th>Statut</th>
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td>
                                <i className="fas fa-file-pdf text-danger me-2"></i>
                                Relevé de compte - Décembre 2025
                              </td>
                              <td>30/12/2025</td>
                              <td><span className="badge bg-success">Disponible</span></td>
                              <td>
                                <button className="btn btn-sm btn-outline-primary" onClick={() => profile?.accounts?.[0] && handleDownloadStatement(profile.accounts[0].rib)}>
                                  <i className="fas fa-download"></i>
                                </button>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="row">
              <div className="col-md-6">
                <div className="card border-0 shadow-sm">
                  <div className="card-header">
                    <h5 className="mb-0">
                      <i className="fas fa-user-cog me-2"></i>
                      Paramètres du compte
                    </h5>
                  </div>
                  <div className="card-body">
                    <div className="list-group list-group-flush">
                      <button
                        className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
                        onClick={() => navigate('/change-password')}
                      >
                        <div>
                          <i className="fas fa-key me-2 text-warning"></i>
                          Changer le mot de passe
                        </div>
                        <i className="fas fa-chevron-right"></i>
                      </button>

                      <div className="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                          <i className="fas fa-bell me-2 text-info"></i>
                          Notifications par email
                        </div>
                        <div className="form-check form-switch">
                          <input className="form-check-input" type="checkbox" defaultChecked />
                        </div>
                      </div>

                      <div className="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                          <i className="fas fa-shield-alt me-2 text-success"></i>
                          Authentification à deux facteurs
                        </div>
                        <span className="badge bg-warning">Bientôt</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="card border-0 shadow-sm">
                  <div className="card-header">
                    <h5 className="mb-0">
                      <i className="fas fa-info-circle me-2"></i>
                      Informations
                    </h5>
                  </div>
                  <div className="card-body">
                    <div className="mb-3">
                      <label className="form-label">Nom d'utilisateur</label>
                      <input
                        type="text"
                        className="form-control"
                        value={user}
                        readOnly
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Type de compte</label>
                      <input
                        type="text"
                        className="form-control"
                        value="Client Finora Bank Premium"
                        readOnly
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Membre depuis</label>
                      <input
                        type="text"
                        className="form-control"
                        value={new Date().getFullYear()}
                        readOnly
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClientProfile;
