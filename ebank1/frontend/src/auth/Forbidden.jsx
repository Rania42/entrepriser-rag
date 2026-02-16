import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Forbidden = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-vh-100 d-flex align-items-center" style={{
      background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 50%, #fef3c7 100%)'
    }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6">
            <div className="card border-0" style={{
              borderRadius: '24px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)'
            }}>
              <div className="card-body text-center p-5">
                {/* Warning Icon */}
                <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-4" style={{
                  width: '100px',
                  height: '100px',
                  background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                  boxShadow: '0 10px 40px rgba(245, 158, 11, 0.3)'
                }}>
                  <i className="fas fa-exclamation-triangle text-white" style={{ fontSize: '2.5rem' }}></i>
                </div>

                <h2 className="fw-bold mb-3" style={{ color: '#92400e' }}>Accès Interdit</h2>

                <p className="text-muted mb-4 fs-6">
                  Vous n'avez pas les permissions nécessaires pour accéder à cette fonctionnalité.
                  Veuillez contacter votre administrateur.
                </p>

                <div className="bg-light rounded-3 p-3 mb-4">
                  <div className="d-flex align-items-center justify-content-center">
                    <i className="fas fa-user-circle text-muted me-2"></i>
                    <span className="text-muted">Connecté en tant que:</span>
                    <strong className="ms-2">{user}</strong>
                  </div>
                </div>

                <div className="d-flex gap-3 justify-content-center">
                  <Link to="/" className="btn btn-primary px-4 py-2" style={{
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)'
                  }}>
                    <i className="fas fa-home me-2"></i>
                    Retour à l'accueil
                  </Link>
                  <button
                    onClick={logout}
                    className="btn btn-outline-secondary px-4 py-2"
                    style={{ borderRadius: '12px' }}
                  >
                    <i className="fas fa-sign-out-alt me-2"></i>
                    Se déconnecter
                  </button>
                </div>

                <hr className="my-4" />

                <div className="d-flex align-items-center justify-content-center text-muted small">
                  <i className="fas fa-headset me-2"></i>
                  Si vous pensez qu'il s'agit d'une erreur, contactez le support technique.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Forbidden;
