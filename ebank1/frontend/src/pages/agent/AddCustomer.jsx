import React, { useState } from 'react';
import customerApi from '../../api/customerApi';
import { validators } from '../../utils/validators';
import { useToasts } from '../../components/Toasts';

const AddCustomer = () => {
  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    identityRef: '',
    username: '', // This will be used as email
    birthDate: '',
    address: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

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

    const firstnameError = validators.required(formData.firstname, 'Prénom');
    if (firstnameError) newErrors.firstname = firstnameError;

    const lastnameError = validators.required(formData.lastname, 'Nom');
    if (lastnameError) newErrors.lastname = lastnameError;

    const identityRefError = validators.required(formData.identityRef, 'Numéro d\'identité') ||
                             validators.identityRef(formData.identityRef);
    if (identityRefError) newErrors.identityRef = identityRefError;

    const emailError = validators.required(formData.username, 'Email') ||
                      validators.email(formData.username);
    if (emailError) newErrors.username = emailError;

    const birthDateError = validators.required(formData.birthDate, 'Date d\'anniversaire') ||
                          validators.date(formData.birthDate);
    if (birthDateError) newErrors.birthDate = birthDateError;

    const addressError = validators.required(formData.address, 'Adresse postale');
    if (addressError) newErrors.address = addressError;


    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await customerApi.createCustomer(formData);

      // Reset form
      setFormData({
        firstname: '',
        lastname: '',
        identityRef: '',
        username: '',
        birthDate: '',
        address: ''
      });

      // Afficher le message du backend (inclut info sur l'email)
      const successMessage = response?.message ||
        `Client créé avec succès ! Un email avec les identifiants a été envoyé à ${formData.username}.`;

      // Si le mot de passe temporaire est retourné, c'est que l'email n'a pas pu être envoyé
      if (response?.temporaryPassword) {
        // Afficher une alerte avec les identifiants à communiquer au client
        alert(
          `✅ CLIENT CRÉÉ AVEC SUCCÈS\n\n` +
          `⚠️ IMPORTANT : L'email n'a pas pu être envoyé.\n` +
          `Veuillez communiquer MANUELLEMENT ces identifiants au client :\n\n` +
          `📧 Login / Email : ${response.username}\n` +
          `🔑 Mot de passe : ${response.temporaryPassword}\n\n` +
          `Le client doit changer ce mot de passe lors de sa première connexion.`
        );
      }

      showSuccess(successMessage);
    } catch (error) {
      showError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      firstname: '',
      lastname: '',
      identityRef: '',
      username: '',
      birthDate: '',
      address: ''
    });
    setErrors({});
  };

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          {/* Header */}
          <div className="card border-0 mb-4 overflow-hidden" style={{
            background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
            borderRadius: '20px',
            boxShadow: '0 10px 40px rgba(30, 58, 95, 0.3)'
          }}>
            <div className="card-body p-4">
              <div className="d-flex align-items-center">
                <div className="d-flex align-items-center justify-content-center rounded-circle me-3" style={{
                  width: '55px',
                  height: '55px',
                  background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                  boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)'
                }}>
                  <i className="fas fa-user-plus text-white" style={{ fontSize: '1.5rem' }}></i>
                </div>
                <div className="text-white">
                  <h3 className="mb-0 fw-bold">Nouveau Client</h3>
                  <p className="mb-0 opacity-75 small">Enregistrer un nouveau client dans le système</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0" style={{ borderRadius: '20px' }}>
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                <div className="row g-4">
                  <div className="col-md-6">
                    <div className="mb-4">
                      <label htmlFor="firstname" className="form-label fw-semibold">
                        <i className="fas fa-user me-2 text-muted"></i>
                        Prénom *
                      </label>
                      <input
                        type="text"
                        className={`form-control form-control-lg ${errors.firstname ? 'is-invalid' : ''}`}
                        id="firstname"
                        name="firstname"
                        value={formData.firstname}
                        onChange={handleChange}
                        placeholder="Entrez le prénom"
                        style={{ borderRadius: '12px' }}
                      />
                      {errors.firstname && (
                        <div className="invalid-feedback">
                          {errors.firstname}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="mb-4">
                      <label htmlFor="lastname" className="form-label fw-semibold">
                        <i className="fas fa-user me-2 text-muted"></i>
                        Nom *
                      </label>
                      <input
                        type="text"
                        className={`form-control form-control-lg ${errors.lastname ? 'is-invalid' : ''}`}
                        id="lastname"
                        name="lastname"
                        value={formData.lastname}
                        onChange={handleChange}
                        placeholder="Entrez le nom de famille"
                        style={{ borderRadius: '12px' }}
                      />
                      {errors.lastname && (
                        <div className="invalid-feedback">
                          {errors.lastname}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="row g-4">
                  <div className="col-md-6">
                    <div className="mb-4">
                      <label htmlFor="identityRef" className="form-label fw-semibold">
                        <i className="fas fa-id-card me-2 text-muted"></i>
                        Numéro d'identité *
                      </label>
                      <input
                        type="text"
                        className={`form-control form-control-lg ${errors.identityRef ? 'is-invalid' : ''}`}
                        id="identityRef"
                        name="identityRef"
                        value={formData.identityRef}
                        onChange={handleChange}
                        placeholder="Ex: A123456"
                        style={{ textTransform: 'uppercase', borderRadius: '12px', letterSpacing: '1px' }}
                      />
                      {errors.identityRef && (
                        <div className="invalid-feedback">
                          {errors.identityRef}
                        </div>
                      )}
                      <div className="form-text">
                        <i className="fas fa-info-circle me-1"></i>
                        Numéro unique (lettres majuscules et chiffres uniquement)
                      </div>
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="mb-4">
                      <label htmlFor="username" className="form-label fw-semibold">
                        <i className="fas fa-envelope me-2 text-muted"></i>
                        Email *
                      </label>
                      <input
                        type="email"
                        className={`form-control form-control-lg ${errors.username ? 'is-invalid' : ''}`}
                        id="username"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        placeholder="exemple@email.com"
                        style={{ borderRadius: '12px' }}
                      />
                      {errors.username && (
                        <div className="invalid-feedback">
                          {errors.username}
                        </div>
                      )}
                      <div className="form-text">
                        <i className="fas fa-info-circle me-1"></i>
                        L'email servira de nom d'utilisateur
                      </div>
                    </div>
                  </div>
                </div>

                <div className="row g-4">
                  <div className="col-md-6">
                    <div className="mb-4">
                      <label htmlFor="birthDate" className="form-label fw-semibold">
                        <i className="fas fa-calendar-alt me-2 text-muted"></i>
                        Date d'anniversaire *
                      </label>
                      <input
                        type="date"
                        className={`form-control form-control-lg ${errors.birthDate ? 'is-invalid' : ''}`}
                        id="birthDate"
                        name="birthDate"
                        value={formData.birthDate}
                        onChange={handleChange}
                        style={{ borderRadius: '12px' }}
                      />
                      {errors.birthDate && (
                        <div className="invalid-feedback">
                          {errors.birthDate}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="mb-4">
                      <label htmlFor="address" className="form-label fw-semibold">
                        <i className="fas fa-map-marker-alt me-2 text-muted"></i>
                        Adresse postale *
                      </label>
                      <textarea
                        className={`form-control ${errors.address ? 'is-invalid' : ''}`}
                        id="address"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="Adresse complète"
                        rows="3"
                        style={{ borderRadius: '12px' }}
                      />
                      {errors.address && (
                        <div className="invalid-feedback">
                          {errors.address}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-3 mt-4 pt-3" style={{ borderTop: '1px solid #e2e8f0' }}>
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
                    type="submit"
                    className="btn btn-lg text-white px-5"
                    disabled={isLoading}
                    style={{
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 4px 15px rgba(16, 185, 129, 0.4)'
                    }}
                  >
                    {isLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Création...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-plus me-2"></i>
                        Créer le client
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddCustomer;
