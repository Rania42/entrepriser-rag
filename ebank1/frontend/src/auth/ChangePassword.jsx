import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authApi from '../api/authApi';
import { useAuth } from '../context/AuthContext';
import { useToasts } from '../components/Toasts';

const ChangePassword = () => {
  const [formData, setFormData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { showSuccess, showError } = useToasts();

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
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.oldPassword) {
      newErrors.oldPassword = 'Ancien mot de passe requis';
    }

    if (!formData.newPassword) {
      newErrors.newPassword = 'Nouveau mot de passe requis';
    } else if (formData.newPassword.length < 6) {
      newErrors.newPassword = 'Le mot de passe doit contenir au moins 6 caractères';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Confirmation du mot de passe requise';
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    setIsLoading(true);
    try {
      await authApi.changePassword({
        username: user,
        oldPassword: formData.oldPassword,
        newPassword: formData.newPassword
      });

      showSuccess('Mot de passe modifié avec succès. Veuillez vous reconnecter.');

      // Déconnexion automatique après changement de mot de passe
      setTimeout(() => {
        logout();
        navigate('/login');
      }, 2000);

    } catch (error) {
      showError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      oldPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    setErrors({});
  };

  return (
    <div className="container-fluid">
      <div className="row justify-content-center">
        <div className="col-lg-6 col-md-8">
          <div className="card border-0" style={{ borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.08)' }}>
            {/* Header with gradient */}
            <div className="card-header border-0 text-white p-4" style={{
              background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
              borderRadius: '24px 24px 0 0'
            }}>
              <div className="d-flex align-items-center">
                <div className="d-flex align-items-center justify-content-center rounded-circle me-3" style={{
                  width: '50px',
                  height: '50px',
                  background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                  boxShadow: '0 4px 15px rgba(245, 158, 11, 0.3)'
                }}>
                  <i className="fas fa-key text-white" style={{ fontSize: '1.25rem' }}></i>
                </div>
                <div>
                  <h4 className="mb-0 fw-bold">Changer mot de passe</h4>
                  <small className="opacity-75">Mettez à jour votre mot de passe</small>
                </div>
              </div>
            </div>
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                {/* Ancien mot de passe */}
                <div className="mb-4">
                  <label htmlFor="oldPassword" className="form-label fw-semibold">
                    <i className="fas fa-lock me-2 text-muted"></i>
                    Ancien mot de passe *
                  </label>
                  <input
                    type="password"
                    className={`form-control form-control-lg ${errors.oldPassword ? 'is-invalid' : ''}`}
                    id="oldPassword"
                    name="oldPassword"
                    value={formData.oldPassword}
                    onChange={handleChange}
                    placeholder="Saisissez votre ancien mot de passe"
                    style={{ borderRadius: '12px' }}
                  />
                  {errors.oldPassword && (
                    <div className="invalid-feedback">
                      {errors.oldPassword}
                    </div>
                  )}
                </div>

                {/* Nouveau mot de passe */}
                <div className="mb-4">
                  <label htmlFor="newPassword" className="form-label fw-semibold">
                    <i className="fas fa-lock-open me-2 text-muted"></i>
                    Nouveau mot de passe *
                  </label>
                  <input
                    type="password"
                    className={`form-control form-control-lg ${errors.newPassword ? 'is-invalid' : ''}`}
                    id="newPassword"
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleChange}
                    placeholder="Saisissez votre nouveau mot de passe"
                    style={{ borderRadius: '12px' }}
                  />
                  {errors.newPassword && (
                    <div className="invalid-feedback">
                      {errors.newPassword}
                    </div>
                  )}
                  <div className="form-text">
                    <i className="fas fa-info-circle me-1"></i>
                    Minimum 6 caractères
                  </div>
                </div>

                {/* Confirmation nouveau mot de passe */}
                <div className="mb-4">
                  <label htmlFor="confirmPassword" className="form-label fw-semibold">
                    <i className="fas fa-check-double me-2 text-muted"></i>
                    Confirmer le nouveau mot de passe *
                  </label>
                  <input
                    type="password"
                    className={`form-control form-control-lg ${errors.confirmPassword ? 'is-invalid' : ''}`}
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirmez votre nouveau mot de passe"
                    style={{ borderRadius: '12px' }}
                  />
                  {errors.confirmPassword && (
                    <div className="invalid-feedback">
                      {errors.confirmPassword}
                    </div>
                  )}
                </div>

                {/* Boutons */}
                <div className="d-flex flex-wrap gap-2">
                  <button
                    type="submit"
                    className="btn btn-lg text-white px-4"
                    disabled={isLoading}
                    style={{
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)'
                    }}
                  >
                    {isLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Modification...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-save me-2"></i>
                        Modifier
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    className="btn btn-lg px-4"
                    onClick={handleReset}
                    disabled={isLoading}
                    style={{
                      background: '#f1f5f9',
                      border: 'none',
                      borderRadius: '12px',
                      color: '#64748b'
                    }}
                  >
                    <i className="fas fa-undo me-2"></i>
                    Réinitialiser
                  </button>

                  <button
                    type="button"
                    className="btn btn-lg px-4"
                    onClick={() => navigate(-1)}
                    disabled={isLoading}
                    style={{
                      background: 'transparent',
                      border: '2px solid #e2e8f0',
                      borderRadius: '12px',
                      color: '#64748b'
                    }}
                  >
                    <i className="fas fa-arrow-left me-2"></i>
                    Retour
                  </button>
                </div>
              </form>

              <hr className="my-4" />

              {/* Information de sécurité */}
              <div className="p-4 rounded-3" style={{
                background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(29, 78, 216, 0.1) 100%)',
                borderLeft: '4px solid #3b82f6'
              }}>
                <h6 className="fw-bold text-primary mb-3">
                  <i className="fas fa-shield-alt me-2"></i>
                  Conseils de sécurité
                </h6>
                <ul className="mb-0 ps-3" style={{ color: '#1e40af' }}>
                  <li className="mb-2">Utilisez un mot de passe fort et unique</li>
                  <li className="mb-2">Ne partagez jamais vos identifiants</li>
                  <li>Vous serez déconnecté après le changement</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
