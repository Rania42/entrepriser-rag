import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import authApi from '../api/authApi';
import { validators } from '../utils/validators';

const Login = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, getRedirectPath } = useAuth();

  // Si déjà connecté, rediriger vers la bonne page
  useEffect(() => {
    if (isAuthenticated()) {
      console.log('🔐 Login: Utilisateur déjà connecté, redirection...');
      const redirectPath = getRedirectPath();
      console.log('🔐 Login: Redirection vers', redirectPath);
      navigate(redirectPath, { replace: true });
    }
  }, [isAuthenticated, navigate, getRedirectPath]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Clear server error
    if (serverError) {
      setServerError('');
    }
  };

  const validateForm = () => {
    const newErrors = {};

    const usernameError = validators.required(formData.username, 'Nom d\'utilisateur');
    if (usernameError) newErrors.username = usernameError;

    const passwordError = validators.required(formData.password, 'Mot de passe');
    if (passwordError) newErrors.password = passwordError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setServerError('');

    try {
      console.log('🔐 Login: Tentative de connexion pour', formData.username);
      const response = await authApi.signin(formData);
      console.log('🔐 Login: Réponse du serveur:', response);

      // Vérifier que la réponse contient les données nécessaires
      if (!response || !response.jwtToken) {
        console.error('🔐 Login: Réponse invalide du serveur');
        setServerError('Erreur de connexion: réponse invalide du serveur');
        setIsLoading(false);
        return;
      }

      // Appeler la fonction login du contexte
      console.log('🔐 Login: Enregistrement de la session...');
      login(response);

      // Attendre un instant pour que le contexte se mette à jour
      await new Promise(resolve => setTimeout(resolve, 200));

      // Déterminer la route de redirection
      const { roles } = response;
      console.log('🔐 Login: Roles reçus:', roles);

      let redirectPath = '/';
      if (roles && Array.isArray(roles)) {
        // Vérifier chaque rôle avec et sans préfixe ROLE_
        const hasAgentRole = roles.some(r =>
          r === 'AGENT_GUICHET' || r === 'ROLE_AGENT_GUICHET'
        );
        const hasAdminRole = roles.some(r =>
          r === 'ADMIN' || r === 'ROLE_ADMIN'
        );
        const hasClientRole = roles.some(r =>
          r === 'CLIENT' || r === 'ROLE_CLIENT'
        );

        console.log('🔐 Login: Rôles détectés:', { hasAgentRole, hasAdminRole, hasClientRole });

        if (hasAgentRole || hasAdminRole) {
          redirectPath = '/agent/dashboard';
        } else if (hasClientRole) {
          redirectPath = '/client/dashboard';
        }
      }

      // Récupérer le chemin depuis location.state si disponible
      const from = location.state?.from?.pathname;
      // Utiliser le from seulement s'il est défini et pas /login
      const finalPath = (from && from !== '/login') ? from : redirectPath;
      console.log('🔐 Login: Redirection finale vers', finalPath);

      // Effectuer la navigation avec force reload pour s'assurer que tout est bien chargé
      window.location.href = finalPath;

    } catch (error) {
      console.error('🔐 Login: Erreur de connexion:', error);
      setServerError(error.message || 'Erreur de connexion');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center" style={{
      background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)'
    }}>
      {/* Background Pattern */}
      <div className="position-absolute w-100 h-100" style={{
        backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.03"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
        opacity: 0.5,
        top: 0,
        left: 0
      }}></div>

      <div className="container position-relative">
        <div className="row justify-content-center">
          <div className="col-md-5 col-lg-4">
            {/* Logo Section */}
            <div className="text-center mb-4">
              <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3" style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)',
                boxShadow: '0 10px 40px rgba(212, 175, 55, 0.3)'
              }}>
                <i className="fas fa-university fa-2x text-dark"></i>
              </div>
              <h1 className="text-white fw-bold mb-1" style={{ letterSpacing: '-0.02em' }}>Finora Bank</h1>
              <p className="text-white-50 small">Services Bancaires Premium</p>
            </div>

            <div className="card border-0" style={{
              borderRadius: '24px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
            }}>
              <div className="card-body p-4 p-md-5">
                <div className="text-center mb-4">
                  <h4 className="fw-bold text-dark mb-1">Bienvenue</h4>
                  <p className="text-muted small mb-0">Connectez-vous à votre espace sécurisé</p>
                </div>

                {serverError && (
                  <div className="alert alert-danger d-flex align-items-center" role="alert">
                    <i className="fas fa-exclamation-circle me-2"></i>
                    <div>{serverError}</div>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="mb-4">
                    <label htmlFor="username" className="form-label fw-semibold">
                      <i className="fas fa-user me-2 text-muted"></i>
                      Nom d'utilisateur
                    </label>
                    <input
                      type="text"
                      className={`form-control form-control-lg ${errors.username ? 'is-invalid' : ''}`}
                      id="username"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      placeholder="Entrez votre identifiant"
                      style={{ borderRadius: '12px' }}
                    />
                    {errors.username && (
                      <div className="invalid-feedback">
                        {errors.username}
                      </div>
                    )}
                  </div>

                  <div className="mb-4">
                    <label htmlFor="password" className="form-label fw-semibold">
                      <i className="fas fa-lock me-2 text-muted"></i>
                      Mot de passe
                    </label>
                    <input
                      type="password"
                      className={`form-control form-control-lg ${errors.password ? 'is-invalid' : ''}`}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Entrez votre mot de passe"
                      style={{ borderRadius: '12px' }}
                    />
                    {errors.password && (
                      <div className="invalid-feedback">
                        {errors.password}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="btn btn-lg w-100 text-white fw-semibold"
                    disabled={isLoading}
                    style={{
                      background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
                      borderRadius: '12px',
                      padding: '0.875rem',
                      boxShadow: '0 4px 14px rgba(30, 58, 95, 0.4)'
                    }}
                  >
                    {isLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Connexion en cours...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-sign-in-alt me-2"></i>
                        Se connecter
                      </>
                    )}
                  </button>
                </form>

                {/* Security Badge */}
                <div className="text-center mt-4 pt-3 border-top">
                  <div className="d-inline-flex align-items-center text-success small">
                    <i className="fas fa-shield-alt me-2"></i>
                    <span>Connexion sécurisée SSL</span>
                  </div>
                </div>

                <div className="text-center mt-3">
                  <small className="text-muted">
                    <i className="fas fa-info-circle me-1"></i>
                    Problème de connexion ? Contactez votre administrateur.
                  </small>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center mt-4">
              <small className="text-white-50">
                © 2024 Finora Bank. Tous droits réservés.
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
