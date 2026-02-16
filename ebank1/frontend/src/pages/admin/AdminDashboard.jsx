import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import adminApi from '../../api/adminApi';
import Loading from '../../components/Loading';
import { useToasts } from '../../components/Toasts';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentActivities, setRecentActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { showError } = useToasts();

  const loadDashboardStats = useCallback(async () => {
    setIsLoading(true);
    try {
      const [statsResponse, activitiesResponse] = await Promise.all([
        adminApi.getDashboardStats(),
        adminApi.getRecentActivities()
      ]);
      setStats(statsResponse);
      setRecentActivities(activitiesResponse || []);
    } catch (error) {
      showError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    loadDashboardStats();
  }, [loadDashboardStats]);

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MAD'
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'TRANSACTION':
        return 'fas fa-exchange-alt text-primary';
      case 'NEW_CUSTOMER':
        return 'fas fa-user-plus text-success';
      case 'NEW_ACCOUNT':
        return 'fas fa-credit-card text-info';
      case 'ACCOUNT_STATUS':
        return 'fas fa-lock text-warning';
      default:
        return 'fas fa-info-circle text-secondary';
    }
  };

  if (isLoading) {
    return <Loading message="Chargement des statistiques..." />;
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
                  <div className="d-flex align-items-center">
                    <div className="d-flex align-items-center justify-content-center rounded-circle me-3" style={{
                      width: '60px',
                      height: '60px',
                      background: 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)',
                      boxShadow: '0 4px 15px rgba(212, 175, 55, 0.3)'
                    }}>
                      <i className="fas fa-chart-pie text-dark" style={{ fontSize: '1.5rem' }}></i>
                    </div>
                    <div className="text-white">
                      <h2 className="mb-0 fw-bold">Dashboard Administrateur</h2>
                      <p className="mb-0 opacity-75">Vue d'ensemble de la banque Finora</p>
                    </div>
                  </div>
                </div>
                <div className="col-md-4 text-md-end mt-3 mt-md-0">
                  <div className="d-inline-block p-3 rounded-3" style={{
                    background: 'rgba(255,255,255,0.1)',
                    backdropFilter: 'blur(10px)'
                  }}>
                    <small className="text-white-50 d-block">
                      <i className="fas fa-sync-alt me-1"></i>
                      Dernière mise à jour
                    </small>
                    <span className="text-white fw-semibold">{new Date().toLocaleString('fr-FR')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cartes de statistiques Premium */}
      {stats && (
        <div className="row mb-4 g-4">
          <div className="col-xl-3 col-lg-6">
            <div className="card border-0 h-100" style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              borderRadius: '16px',
              boxShadow: '0 10px 30px rgba(59, 130, 246, 0.3)'
            }}>
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-start">
                  <div className="text-white">
                    <p className="mb-1 opacity-75 text-uppercase small fw-semibold" style={{ letterSpacing: '0.05em' }}>Total Clients</p>
                    <h2 className="mb-0 fw-bold">{stats.totalCustomers}</h2>
                    <small className="opacity-75">clients enregistrés</small>
                  </div>
                  <div className="rounded-circle bg-white bg-opacity-25 p-3 d-flex align-items-center justify-content-center" style={{ width: '56px', height: '56px' }}>
                    <i className="fas fa-users fa-lg text-white"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-lg-6">
            <div className="card border-0 h-100" style={{
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              borderRadius: '16px',
              boxShadow: '0 10px 30px rgba(16, 185, 129, 0.3)'
            }}>
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-start">
                  <div className="text-white">
                    <p className="mb-1 opacity-75 text-uppercase small fw-semibold" style={{ letterSpacing: '0.05em' }}>Comptes Actifs</p>
                    <h2 className="mb-0 fw-bold">{stats.activeAccounts}</h2>
                    <small className="opacity-75">sur {stats.totalAccounts} total</small>
                  </div>
                  <div className="rounded-circle bg-white bg-opacity-25 p-3 d-flex align-items-center justify-content-center" style={{ width: '56px', height: '56px' }}>
                    <i className="fas fa-credit-card fa-lg text-white"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-lg-6">
            <div className="card border-0 h-100" style={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
              borderRadius: '16px',
              boxShadow: '0 10px 30px rgba(139, 92, 246, 0.3)'
            }}>
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-start">
                  <div className="text-white">
                    <p className="mb-1 opacity-75 text-uppercase small fw-semibold" style={{ letterSpacing: '0.05em' }}>Total Comptes</p>
                    <h2 className="mb-0 fw-bold">{stats.totalAccounts}</h2>
                    <small className="opacity-75">comptes bancaires</small>
                  </div>
                  <div className="rounded-circle bg-white bg-opacity-25 p-3 d-flex align-items-center justify-content-center" style={{ width: '56px', height: '56px' }}>
                    <i className="fas fa-wallet fa-lg text-white"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-lg-6">
            <div className="card border-0 h-100" style={{
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              borderRadius: '16px',
              boxShadow: '0 10px 30px rgba(245, 158, 11, 0.3)'
            }}>
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-start">
                  <div className="text-white">
                    <p className="mb-1 opacity-75 text-uppercase small fw-semibold" style={{ letterSpacing: '0.05em' }}>Solde Total</p>
                    <h2 className="mb-0 fw-bold" style={{ fontSize: '1.5rem' }}>{formatAmount(stats.totalBalance)}</h2>
                    <small className="opacity-75">en circulation</small>
                  </div>
                  <div className="rounded-circle bg-white bg-opacity-25 p-3 d-flex align-items-center justify-content-center" style={{ width: '56px', height: '56px' }}>
                    <i className="fas fa-coins fa-lg text-white"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Actions rapides */}
      <div className="row mb-4">
        <div className="col-12">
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
                <h5 className="mb-0 fw-bold">Actions Rapides</h5>
              </div>
            </div>
            <div className="card-body p-4">
              <div className="row g-3">
                <div className="col-lg-3 col-md-6">
                  <Link to="/agent/add-customer" className="text-decoration-none">
                    <div className="p-4 rounded-3 text-center h-100" style={{
                      background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(29, 78, 216, 0.1) 100%)',
                      border: '2px solid rgba(59, 130, 246, 0.2)',
                      transition: 'all 0.3s ease'
                    }}>
                      <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3" style={{
                        width: '60px',
                        height: '60px',
                        background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)'
                      }}>
                        <i className="fas fa-user-plus fa-lg text-white"></i>
                      </div>
                      <h6 className="mb-0 text-dark fw-semibold">Nouveau Client</h6>
                    </div>
                  </Link>
                </div>
                <div className="col-lg-3 col-md-6">
                  <Link to="/agent/add-bank-account" className="text-decoration-none">
                    <div className="p-4 rounded-3 text-center h-100" style={{
                      background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(5, 150, 105, 0.1) 100%)',
                      border: '2px solid rgba(16, 185, 129, 0.2)',
                      transition: 'all 0.3s ease'
                    }}>
                      <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3" style={{
                        width: '60px',
                        height: '60px',
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                      }}>
                        <i className="fas fa-plus-circle fa-lg text-white"></i>
                      </div>
                      <h6 className="mb-0 text-dark fw-semibold">Nouveau Compte</h6>
                    </div>
                  </Link>
                </div>
                <div className="col-lg-3 col-md-6">
                  <Link to="/agent/customers" className="text-decoration-none">
                    <div className="p-4 rounded-3 text-center h-100" style={{
                      background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(124, 58, 237, 0.1) 100%)',
                      border: '2px solid rgba(139, 92, 246, 0.2)',
                      transition: 'all 0.3s ease'
                    }}>
                      <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3" style={{
                        width: '60px',
                        height: '60px',
                        background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'
                      }}>
                        <i className="fas fa-list fa-lg text-white"></i>
                      </div>
                      <h6 className="mb-0 text-dark fw-semibold">Gérer Clients</h6>
                    </div>
                  </Link>
                </div>
                <div className="col-lg-3 col-md-6">
                  <Link to="/agent/transactions" className="text-decoration-none">
                    <div className="p-4 rounded-3 text-center h-100" style={{
                      background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(217, 119, 6, 0.1) 100%)',
                      border: '2px solid rgba(245, 158, 11, 0.2)',
                      transition: 'all 0.3s ease'
                    }}>
                      <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3" style={{
                        width: '60px',
                        height: '60px',
                        background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
                      }}>
                        <i className="fas fa-exchange-alt fa-lg text-white"></i>
                      </div>
                      <h6 className="mb-0 text-dark fw-semibold">Transactions</h6>
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Activités récentes */}
      <div className="row">
        <div className="col-12">
          <div className="card border-0" style={{ borderRadius: '20px' }}>
            <div className="card-header bg-transparent border-0 py-3 px-4">
              <div className="d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center">
                  <div className="d-flex align-items-center justify-content-center rounded me-3" style={{
                    width: '40px',
                    height: '40px',
                    background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
                    borderRadius: '10px'
                  }}>
                    <i className="fas fa-history text-white"></i>
                  </div>
                  <h5 className="mb-0 fw-bold">Activités Récentes</h5>
                </div>
                <Link to="/agent/transactions" className="btn btn-sm px-3 py-2" style={{
                  background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
                  color: 'white',
                  borderRadius: '10px',
                  border: 'none'
                }}>
                  <i className="fas fa-arrow-right me-2"></i>
                  Voir tout
                </Link>
              </div>
            </div>
            <div className="card-body p-4">
              {recentActivities && recentActivities.length > 0 ? (
                <div className="table-responsive" style={{ borderRadius: '12px', overflow: 'hidden' }}>
                  <table className="table table-hover mb-0">
                    <thead style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)' }}>
                      <tr>
                        <th className="border-0 py-3 px-4 fw-semibold text-muted" style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Type</th>
                        <th className="border-0 py-3 fw-semibold text-muted" style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description</th>
                        <th className="border-0 py-3 fw-semibold text-muted" style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Montant</th>
                        <th className="border-0 py-3 fw-semibold text-muted" style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date</th>
                        <th className="border-0 py-3 fw-semibold text-muted" style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentActivities.slice(0, 10).map((activity, index) => (
                        <tr key={activity.id || index} style={{
                          borderLeft: activity.type === 'CREDIT' ? '4px solid #10b981' : '4px solid #ef4444'
                        }}>
                          <td className="py-3 px-4 align-middle">
                            <div className="d-flex align-items-center">
                              <div className="d-flex align-items-center justify-content-center rounded me-2" style={{
                                width: '32px',
                                height: '32px',
                                background: activity.type === 'CREDIT'
                                  ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(5, 150, 105, 0.1) 100%)'
                                  : 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(220, 38, 38, 0.1) 100%)'
                              }}>
                                <i className={`${getActivityIcon(activity.type)}`} style={{ fontSize: '0.8rem' }}></i>
                              </div>
                              <span className="fw-medium">{activity.type === 'CREDIT' ? 'Crédit' : activity.type === 'DEBIT' ? 'Débit' : activity.type}</span>
                            </div>
                          </td>
                          <td className="py-3 align-middle">
                            <span className="text-truncate d-inline-block" style={{maxWidth: '200px', color: '#475569'}}>
                              {activity.description || `Transaction #${activity.id}`}
                            </span>
                          </td>
                          <td className="py-3 align-middle">
                            <span className={`fw-bold ${activity.type === 'CREDIT' ? '' : ''}`} style={{
                              color: activity.type === 'CREDIT' ? '#10b981' : '#ef4444'
                            }}>
                              {activity.type === 'CREDIT' ? '+' : '-'}{formatAmount(Math.abs(activity.amount || 0))}
                            </span>
                          </td>
                          <td className="py-3 align-middle">
                            <small className="text-muted">{formatDate(activity.createdAt)}</small>
                          </td>
                          <td className="py-3 align-middle">
                            <span className="badge px-3 py-2" style={{
                              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                              borderRadius: '20px',
                              fontSize: '0.7rem'
                            }}>
                              <i className="fas fa-check me-1"></i>
                              Effectué
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-5">
                  <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-4" style={{
                    width: '80px',
                    height: '80px',
                    background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)'
                  }}>
                    <i className="fas fa-inbox text-muted" style={{ fontSize: '2rem' }}></i>
                  </div>
                  <h5 className="text-muted mb-2">Aucune activité récente</h5>
                  <p className="text-muted small mb-0">
                    Les transactions et activités apparaîtront ici
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
