import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { isAdmin, isAgent, isClient, logout, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  const handleLogout = async () => {
    try {
      // Fermer la sidebar
      toggleSidebar();

      // Déconnexion
      logout();

      // Redirection vers la page de login
      navigate('/login', { replace: true });

      // Force reload pour nettoyer complètement
      window.location.reload();
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
      logout();
      navigate('/login', { replace: true });
    }
  };

  // UC-1: Menu AGENT_GUICHET (correspond à l'image 2: agentguichet) - Interface professionnelle
  const agentMenuItems = [
    {
      path: '/agent/dashboard',
      icon: 'fas fa-tachometer-alt',
      label: 'Tableau de bord'
    },
    {
      path: '/agent/add-customer',
      icon: 'fas fa-user-plus',
      label: 'Nouveau client'
    },
    {
      path: '/agent/add-bank-account',
      icon: 'fas fa-university',
      label: 'Nouveau compte'
    },
    {
      path: '/agent/customers',
      icon: 'fas fa-users',
      label: 'Gestion clients'
    },
    {
      path: '/agent/bank-accounts',
      icon: 'fas fa-wallet',
      label: 'Gestion comptes'
    },
    {
      path: '/agent/transactions',
      icon: 'fas fa-exchange-alt',
      label: 'Transactions'
    }
  ];

  // UC-1: Menu CLIENT (correspond à l'image 1: client) - Interface professionnelle
  const clientMenuItems = [
    {
      path: '/client/dashboard',
      icon: 'fas fa-chart-line',
      label: 'Tableau de bord',
      badge: 'Nouveau'
    },
    {
      path: '/client/profile',
      icon: 'fas fa-user-circle',
      label: 'Mon profil'
    },
    {
      path: '/client/new-transfer',
      icon: 'fas fa-paper-plane',
      label: 'Nouveau virement'
    },
    {
      path: '/client/transactions',
      icon: 'fas fa-list-alt',
      label: 'Historique transactions'
    }
  ];

  const commonMenuItems = [
    {
      path: '/change-password',
      icon: 'fas fa-key',
      label: 'Changer mot de passe'
    }
  ];

  const getMenuItems = () => {
    let items = [];

    // UC-1: Profils AGENT_GUICHET et CLIENT
    if (isAdmin() || isAgent()) {
      items = [...agentMenuItems];
    } else if (isClient()) {
      items = [...clientMenuItems];
    } else {
      // Fallback: Si l'utilisateur est connecté mais n'a pas de rôles reconnus,
      // afficher le menu agent par défaut (problème de base de données probable)
      console.warn('⚠️ Sidebar: Aucun rôle reconnu, affichage du menu agent par défaut');
      items = [...agentMenuItems];
    }

    return [...items, ...commonMenuItems];
  };

  return (
    <>
      {/* Sidebar overlay for mobile */}
      {isOpen && (
        <div
          className="sidebar-overlay d-lg-none"
          onClick={toggleSidebar}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1040
          }}
        />
      )}

      {/* Sidebar */}
      <div
        className={`sidebar ${isOpen ? 'show' : ''}`}
        style={{
          width: '260px',
          height: '100vh',
          position: 'fixed',
          top: 0,
          left: isOpen ? 0 : '-260px',
          transition: 'left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          zIndex: 1041,
          overflowY: 'auto',
          background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
          boxShadow: '4px 0 20px rgba(0, 0, 0, 0.15)'
        }}
      >
        {/* Sidebar Header */}
        <div className="p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div className="d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center">
              <div className="d-flex align-items-center justify-content-center rounded-circle me-3" style={{
                width: '45px',
                height: '45px',
                background: 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)',
                boxShadow: '0 4px 15px rgba(212, 175, 55, 0.3)'
              }}>
                <i className="fas fa-university text-dark" style={{ fontSize: '1.1rem' }}></i>
              </div>
              <div>
                <h5 className="mb-0 fw-bold text-white" style={{ letterSpacing: '-0.02em' }}>Finora</h5>
                <small className="text-white-50" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Bank</small>
              </div>
            </div>
            <button
              className="btn btn-link text-white-50 d-lg-none p-0"
              onClick={toggleSidebar}
              style={{ fontSize: '1.2rem' }}
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>

        {/* User Info */}
        <div className="p-3 mx-3 mt-3 rounded-3" style={{
          background: 'linear-gradient(135deg, rgba(45, 90, 135, 0.3) 0%, rgba(30, 58, 95, 0.3) 100%)',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <div className="d-flex align-items-center">
            <div className="d-flex align-items-center justify-content-center rounded-circle me-3"
                 style={{
                   width: '42px',
                   height: '42px',
                   background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
                   boxShadow: '0 4px 12px rgba(30, 58, 95, 0.4)'
                 }}>
              <i className="fas fa-user text-white" style={{ fontSize: '0.9rem' }}></i>
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div className="fw-semibold text-white text-truncate" style={{ maxWidth: '140px', fontSize: '0.9rem' }}>
                {user || 'Utilisateur'}
              </div>
              <small className="text-white-50" style={{ fontSize: '0.75rem' }}>
                {isAdmin() || isAgent() ? '🏦 Agent de Guichet' : isClient() ? '👤 Client' : 'Utilisateur'}
              </small>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="p-3 mt-2">
          <small className="text-white-50 text-uppercase fw-semibold px-3 mb-2 d-block" style={{ fontSize: '0.65rem', letterSpacing: '0.1em' }}>
            Menu Principal
          </small>
          <ul className="nav nav-pills flex-column">
            {getMenuItems().map((item, index) => (
              <li key={index} className="nav-item mb-1">
                <Link
                  to={item.path}
                  className={`nav-link d-flex align-items-center py-3 px-3 ${isActive(item.path)}`}
                  onClick={toggleSidebar}
                  style={{
                    borderRadius: '12px',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    color: isActive(item.path) ? '#fff' : 'rgba(255,255,255,0.7)',
                    background: isActive(item.path)
                      ? 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)'
                      : 'transparent',
                    boxShadow: isActive(item.path) ? '0 4px 15px rgba(30, 58, 95, 0.4)' : 'none'
                  }}
                >
                  <div className="d-flex align-items-center justify-content-center me-3" style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    background: isActive(item.path) ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.05)'
                  }}>
                    <i className={item.icon} style={{ fontSize: '0.9rem' }}></i>
                  </div>
                  <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Sidebar Footer */}
        <div className="mt-auto p-4" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          {/* Bouton de déconnexion */}
          <button
            onClick={handleLogout}
            className="btn w-100 mb-4 py-3 d-flex align-items-center justify-content-center"
            style={{
              borderRadius: '12px',
              background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(220, 38, 38, 0.15) 100%)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#fca5a5',
              fontWeight: '600',
              transition: 'all 0.2s ease'
            }}
          >
            <i className="fas fa-sign-out-alt me-2"></i>
            Se déconnecter
          </button>

          <div className="text-center">
            <div className="d-flex align-items-center justify-content-center mb-2">
              <i className="fas fa-shield-alt me-2" style={{ color: '#10b981', fontSize: '0.8rem' }}></i>
              <small className="text-white-50" style={{ fontSize: '0.7rem' }}>Connexion sécurisée</small>
            </div>
            <small className="text-white-50" style={{ fontSize: '0.7rem' }}>
              Finora Bank © 2024
            </small>
          </div>
        </div>
      </div>

      {/* Custom styles - using standard style tag */}
      <style>{`
        .sidebar .nav-link {
          color: rgba(255, 255, 255, 0.8) !important;
        }
        
        .sidebar .nav-link:hover {
          background-color: rgba(255, 255, 255, 0.1) !important;
          color: white !important;
        }
        
        .sidebar .nav-link.active {
          background-color: var(--bs-primary) !important;
          color: white !important;
        }
        
        @media (min-width: 992px) {
          .sidebar {
            left: 0 !important;
          }
        }
      `}</style>
    </>
  );
};

export default Sidebar;
