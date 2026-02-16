import React, { useState, useEffect } from 'react';
import bankAccountApi from '../../api/bankAccountApi';
import customerApi from '../../api/customerApi';
import adminApi from '../../api/adminApi';
import { validators } from '../../utils/validators';
import { useToasts } from '../../components/Toasts';

const AddBankAccount = () => {
  const [formData, setFormData] = useState({
    rib: '',
    customerIdentityRef: '',
    amount: 0 // Initial amount, usually 0 for new accounts
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isValidatingCustomer, setIsValidatingCustomer] = useState(false);
  const [customerInfo, setCustomerInfo] = useState(null);

  // États pour l'autocomplétion
  const [allCustomers, setAllCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const { showSuccess, showError } = useToasts();

  // Charger la liste des clients au démarrage
  useEffect(() => {
    loadAllCustomers();
  }, []);

  const loadAllCustomers = async () => {
    try {
      const customers = await adminApi.getAllCustomers();
      setAllCustomers(customers);
    } catch (error) {
      console.log('Erreur lors du chargement des clients:', error);
    }
  };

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

    // Clear customer info if identity changes
    if (name === 'customerIdentityRef' && customerInfo) {
      setCustomerInfo(null);
    }

    // Autocomplétion pour l'identité du client
    if (name === 'customerIdentityRef' && value.length >= 2) {
      const searchValue = value.toUpperCase();
      const matches = allCustomers.filter(customer =>
        customer.identityRef?.toUpperCase().includes(searchValue) ||
        customer.firstname?.toUpperCase().includes(searchValue) ||
        customer.lastname?.toUpperCase().includes(searchValue)
      ).slice(0, 5); // Limiter à 5 suggestions

      setFilteredCustomers(matches);
      setShowSuggestions(matches.length > 0);
    } else if (name === 'customerIdentityRef') {
      setShowSuggestions(false);
    }
  };

  // Sélectionner un client depuis les suggestions
  const selectCustomer = (customer) => {
    setFormData(prev => ({
      ...prev,
      customerIdentityRef: customer.identityRef
    }));
    setCustomerInfo(customer);
    setShowSuggestions(false);
    setErrors(prev => ({ ...prev, customerIdentityRef: '' }));
  };

  const validateCustomerIdentity = async () => {
    if (!formData.customerIdentityRef) return;

    setIsValidatingCustomer(true);
    try {
      const customer = await customerApi.getCustomerByIdentity(formData.customerIdentityRef);
      setCustomerInfo(customer);
      setErrors(prev => ({ ...prev, customerIdentityRef: '' }));
    } catch (error) {
      setErrors(prev => ({
        ...prev,
        customerIdentityRef: 'Client introuvable'
      }));
      setCustomerInfo(null);
    } finally {
      setIsValidatingCustomer(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    const ribError = validators.required(formData.rib, 'RIB') ||
                    validators.rib(formData.rib);
    if (ribError) newErrors.rib = ribError;

    const customerError = validators.required(formData.customerIdentityRef, 'Identité du client');
    if (customerError) newErrors.customerIdentityRef = customerError;

    // Check if customer was validated
    if (!customerInfo && formData.customerIdentityRef) {
      newErrors.customerIdentityRef = 'Veuillez valider l\'identité du client';
    }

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
      await bankAccountApi.createBankAccount(formData);

      // Reset form
      setFormData({
        rib: '',
        customerIdentityRef: '',
        amount: 0
      });
      setCustomerInfo(null);

      showSuccess(`Compte bancaire créé avec le statut OUVERT`);
    } catch (error) {
      showError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      rib: '',
      customerIdentityRef: '',
      amount: 0
    });
    setErrors({});
    setCustomerInfo(null);
  };

  const formatRib = (value) => {
    // Remove all non-alphanumeric characters and convert to uppercase
    return value.replace(/[^A-Z0-9]/g, '').toUpperCase();
  };

  // Génération automatique d'un RIB au format FR + 32 caractères alphanumériques
  const generateRib = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let rib = 'FR'; // Code pays France

    // Générer 32 caractères aléatoires (total 34 avec FR)
    for (let i = 0; i < 32; i++) {
      rib += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    setFormData(prev => ({
      ...prev,
      rib: rib
    }));

    // Clear error if any
    if (errors.rib) {
      setErrors(prev => ({
        ...prev,
        rib: ''
      }));
    }

    showSuccess('RIB généré automatiquement');
  };

  const handleRibChange = (e) => {
    const formatted = formatRib(e.target.value);
    setFormData(prev => ({
      ...prev,
      rib: formatted
    }));

    if (errors.rib) {
      setErrors(prev => ({
        ...prev,
        rib: ''
      }));
    }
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
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  boxShadow: '0 4px 15px rgba(16, 185, 129, 0.4)'
                }}>
                  <i className="fas fa-university text-white" style={{ fontSize: '1.5rem' }}></i>
                </div>
                <div className="text-white">
                  <h3 className="mb-0 fw-bold">Nouveau Compte Bancaire</h3>
                  <p className="mb-0 opacity-75 small">Créer un compte pour un client existant</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0" style={{ borderRadius: '20px' }}>
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                <div className="row g-4">
                  <div className="col-lg-8">
                    <div className="mb-4">
                      <label htmlFor="rib" className="form-label fw-semibold">
                        <i className="fas fa-credit-card me-2 text-muted"></i>
                        RIB (Relevé d'Identité Bancaire) *
                      </label>
                      <div className="input-group input-group-lg">
                        <input
                          type="text"
                          className={`form-control font-monospace ${errors.rib ? 'is-invalid' : ''}`}
                          id="rib"
                          name="rib"
                          value={formData.rib}
                          onChange={handleRibChange}
                          placeholder="Exemple: FR1420041010050500013M02606"
                          maxLength="34"
                          style={{ borderRadius: '12px 0 0 12px', letterSpacing: '1px' }}
                        />
                        <button
                          type="button"
                          className="btn text-white px-4"
                          onClick={generateRib}
                          title="Générer un RIB automatiquement"
                          style={{
                            background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                            border: 'none',
                            borderRadius: '0 12px 12px 0'
                          }}
                        >
                          <i className="fas fa-magic me-2"></i>
                          Générer
                        </button>
                        {errors.rib && (
                          <div className="invalid-feedback">
                            {errors.rib}
                          </div>
                        )}
                      </div>
                      <div className="form-text">
                        <i className="fas fa-info-circle me-1"></i>
                        Format: 20 à 34 caractères alphanumériques
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-4">
                    <div className="mb-4">
                      <label htmlFor="amount" className="form-label fw-semibold">
                        <i className="fas fa-coins me-2 text-muted"></i>
                        Solde initial
                      </label>
                      <div className="input-group input-group-lg">
                        <input
                          type="number"
                          className="form-control"
                          id="amount"
                          name="amount"
                          value={formData.amount}
                          onChange={handleChange}
                          min="0"
                          step="0.01"
                          style={{ borderRadius: '12px 0 0 12px' }}
                        />
                        <span className="input-group-text fw-semibold" style={{ borderRadius: '0 12px 12px 0', background: '#f1f5f9' }}>MAD</span>
                      </div>
                      <div className="form-text">
                        <i className="fas fa-info-circle me-1"></i>
                        Dépôt initial (optionnel)
                      </div>
                    </div>
                  </div>
                </div>

                <div className="row g-4">
                  <div className="col-lg-8">
                    <div className="mb-4 position-relative">
                      <label htmlFor="customerIdentityRef" className="form-label fw-semibold">
                        <i className="fas fa-user me-2 text-muted"></i>
                        Identité du client *
                      </label>
                      <div className="input-group input-group-lg">
                        <input
                          type="text"
                          className={`form-control ${errors.customerIdentityRef ? 'is-invalid' : customerInfo ? 'is-valid' : ''}`}
                          id="customerIdentityRef"
                          name="customerIdentityRef"
                          value={formData.customerIdentityRef}
                          onChange={handleChange}
                          onFocus={() => {
                            if (formData.customerIdentityRef.length >= 2) {
                              setShowSuggestions(filteredCustomers.length > 0);
                            }
                          }}
                          onBlur={() => {
                            setTimeout(() => setShowSuggestions(false), 200);
                          }}
                          placeholder="Tapez pour rechercher (ex: GI12258, AYA...)"
                          style={{ textTransform: 'uppercase', borderRadius: '12px 0 0 12px', letterSpacing: '1px' }}
                          autoComplete="off"
                        />
                        <button
                          type="button"
                          className="btn px-4"
                          onClick={validateCustomerIdentity}
                          disabled={!formData.customerIdentityRef || isValidatingCustomer}
                          style={{
                            background: '#f1f5f9',
                            border: '2px solid #e2e8f0',
                            borderLeft: 'none',
                            borderRadius: '0 12px 12px 0'
                          }}
                        >
                          {isValidatingCustomer ? (
                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                          ) : (
                            <i className="fas fa-search text-muted"></i>
                          )}
                        </button>
                        {errors.customerIdentityRef && (
                          <div className="invalid-feedback">
                            {errors.customerIdentityRef}
                          </div>
                        )}
                      </div>

                      {/* Dropdown d'autocomplétion amélioré */}
                      {showSuggestions && filteredCustomers.length > 0 && (
                        <div
                          className="position-absolute w-100 bg-white border-0 mt-2"
                          style={{
                            zIndex: 1000,
                            maxHeight: '250px',
                            overflowY: 'auto',
                            borderRadius: '12px',
                            boxShadow: '0 10px 40px rgba(0,0,0,0.15)'
                          }}
                        >
                          {filteredCustomers.map((customer, index) => (
                            <button
                              key={index}
                              type="button"
                              className="w-100 border-0 bg-transparent text-start d-flex justify-content-between align-items-center p-3"
                              onClick={() => selectCustomer(customer)}
                              style={{
                                transition: 'background 0.2s ease',
                                borderBottom: '1px solid #f1f5f9'
                              }}
                              onMouseEnter={(e) => e.target.style.background = '#f8fafc'}
                              onMouseLeave={(e) => e.target.style.background = 'transparent'}
                            >
                              <div>
                                <span className="badge me-2 px-2 py-1" style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', borderRadius: '6px' }}>
                                  {customer.identityRef}
                                </span>
                                <strong>{customer.firstname} {customer.lastname}</strong>
                              </div>
                              <small className="text-muted">{customer.username}</small>
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="form-text">
                        <i className="fas fa-lightbulb me-1 text-warning"></i>
                        Tapez au moins 2 caractères pour voir les suggestions
                      </div>
                    </div>
                  </div>
                </div>

                {/* Customer Information Display */}
                {customerInfo && (
                  <div className="row">
                    <div className="col-lg-8">
                      <div className="p-4 rounded-3 mb-4" style={{
                        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(5, 150, 105, 0.1) 100%)',
                        borderLeft: '4px solid #10b981'
                      }}>
                        <div className="d-flex align-items-center">
                          <div className="d-flex align-items-center justify-content-center rounded-circle me-3" style={{
                            width: '50px',
                            height: '50px',
                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                          }}>
                            <i className="fas fa-check text-white"></i>
                          </div>
                          <div>
                            <h6 className="mb-1 fw-bold text-success">Client vérifié</h6>
                            <p className="mb-0 text-dark fw-semibold">{customerInfo.firstname} {customerInfo.lastname}</p>
                            <small className="text-muted">
                              <span className="badge bg-secondary me-2">{customerInfo.identityRef}</span>
                              {customerInfo.username}
                            </small>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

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
                    disabled={isLoading || !customerInfo}
                    style={{
                      background: customerInfo ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : '#94a3b8',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: customerInfo ? '0 4px 15px rgba(16, 185, 129, 0.4)' : 'none'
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
                        Créer le compte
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

export default AddBankAccount;
