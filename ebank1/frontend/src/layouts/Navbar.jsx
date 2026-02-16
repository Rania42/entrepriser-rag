import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ toggleSidebar }) => {
  const { user, logout, isAdmin, isClient } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  // Fermer le dropdown lors du clic en dehors
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown]);

  const handleLogout = async () => {
    try {
      // Fermer le dropdown
      setShowDropdown(false);

      // Déconnexion - nettoie localStorage et state
      logout();

      // Redirection immédiate vers la page de login
      navigate('/login', { replace: true });

      // Force reload pour s'assurer que tout est bien nettoyé
      window.location.reload();
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
      // Même en cas d'erreur, forcer la déconnexion
      logout();
      navigate('/login', { replace: true });
    }
  };

  const handleChangePassword = () => {
    try {
      // Fermer le dropdown
      setShowDropdown(false);

      // Navigation vers la page de changement de mot de passe
      navigate('/change-password');
    } catch (error) {
      console.error('Erreur lors de la navigation:', error);
    }
  };

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };

  const getUserRole = () => {
    if (isAdmin()) return 'Administrateur';
    if (isClient()) return 'Client';
    return 'Utilisateur';
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark" style={{
      background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
      boxShadow: '0 4px 20px rgba(30, 58, 95, 0.15)',
      padding: '0.75rem 1rem'
    }}>
      <div className="container-fluid">
        {/* Sidebar Toggle */}
        <button
          className="btn btn-link text-white d-lg-none me-2 p-2"
          onClick={toggleSidebar}
          style={{
            textDecoration: 'none',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '10px',
            width: '42px',
            height: '42px'
          }}
        >
          <i className="fas fa-bars"></i>
        </button>

        {/* Brand */}
        <a className="navbar-brand fw-bold d-flex align-items-center" href="/" style={{ letterSpacing: '-0.02em' }}>
          <div className="d-flex align-items-center justify-content-center rounded-circle me-2" style={{
            width: '38px',
            height: '38px',
            background: 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)',
            boxShadow: '0 4px 12px rgba(212, 175, 55, 0.3)'
          }}>
            <i className="fas fa-university text-dark" style={{ fontSize: '1rem' }}></i>
          </div>
          <span className="d-none d-sm-inline">Finora Bank</span>
        </a>

        {/* Spacer */}
        <div className="flex-grow-1"></div>

        {/* User Menu */}
        <div className="dropdown" ref={dropdownRef}>
          <button
            className="btn d-flex align-items-center px-3 py-2"
            type="button"
            onClick={toggleDropdown}
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: 'none',
              borderRadius: '12px',
              transition: 'all 0.2s ease'
            }}
          >
            <div className="d-flex align-items-center justify-content-center rounded-circle me-2"
                 style={{
                   width: '36px',
                   height: '36px',
                   background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
                   boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                 }}>
              <i className="fas fa-user" style={{ color: '#1e3a5f', fontSize: '0.9rem' }}></i>
            </div>
            <div className="text-start d-none d-md-block text-white">
              <div style={{ fontSize: '0.9rem', fontWeight: '600', lineHeight: 1.2 }}>{user}</div>
              <small style={{ fontSize: '0.75rem', opacity: 0.8 }}>{getUserRole()}</small>
            </div>
            <i className="fas fa-chevron-down ms-2 text-white-50" style={{ fontSize: '0.7rem' }}></i>
          </button>

          {showDropdown && (
            <div className="dropdown-menu dropdown-menu-end show" style={{
              borderRadius: '16px',
              border: 'none',
              boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
              padding: '0.75rem',
              minWidth: '220px',
              marginTop: '0.5rem'
            }}>
              <div className="px-3 py-2 mb-2" style={{ background: '#f8fafc', borderRadius: '10px' }}>
                <div className="fw-bold text-dark">{user}</div>
                <small className="text-muted">{getUserRole()}</small>
              </div>

              <button
                className="dropdown-item d-flex align-items-center py-2 px-3"
                onClick={handleChangePassword}
                style={{ borderRadius: '8px' }}
              >
                <div className="d-flex align-items-center justify-content-center rounded me-3" style={{
                  width: '32px',
                  height: '32px',
                  background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
                }}>
                  <i className="fas fa-key text-white" style={{ fontSize: '0.8rem' }}></i>
                </div>
                <span>Changer mot de passe</span>
              </button>

              <hr className="my-2" />

              <button
                className="dropdown-item d-flex align-items-center py-2 px-3"
                onClick={handleLogout}
                style={{ borderRadius: '8px' }}
              >
                <div className="d-flex align-items-center justify-content-center rounded me-3" style={{
                  width: '32px',
                  height: '32px',
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                }}>
                  <i className="fas fa-sign-out-alt text-white" style={{ fontSize: '0.8rem' }}></i>
                </div>
                <span className="text-danger">Se déconnecter</span>
              </button>
            </div>
          )}
        </div>

        {/* Notifications */}
        <button className="btn btn-link text-white ms-3 position-relative p-2" style={{
          textDecoration: 'none',
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '10px',
          width: '42px',
          height: '42px'
        }}>
          <i className="fas fa-bell"></i>
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill"
                style={{
                  fontSize: '0.6rem',
                  display: 'none',
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                }}>
            0
          </span>
        </button>
      </div>

      {/* Dropdown overlay for mobile */}
      {showDropdown && (
        <div
          className="position-fixed w-100 h-100"
          style={{ top: 0, left: 0, zIndex: 1040 }}
          onClick={() => setShowDropdown(false)}
        />
      )}
    </nav>
  );
};

export default Navbar;
