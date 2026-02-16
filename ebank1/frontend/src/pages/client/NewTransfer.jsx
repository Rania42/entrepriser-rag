import React, { useState, useEffect, useCallback } from 'react';
import clientDashboardApi from '../../api/clientDashboardApi';
import transactionApi from '../../api/transactionApi';
import { validators } from '../../utils/validators';
import { useToasts } from '../../components/Toasts';
import { useAuth } from '../../context/AuthContext';

const NewTransfer = () => {
  const [accounts, setAccounts] = useState([]);
  const [formData, setFormData] = useState({
    ribFrom: '',
    ribTo: '',
    amount: '',
    motif: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true);
  const [transferResult, setTransferResult] = useState(null);

  const { showSuccess, showError } = useToasts();
  const { user } = useAuth();

  const loadBankAccounts = useCallback(async () => {
    setIsLoadingAccounts(true);
    try {
      // UC-5: Récupération des comptes du client connecté
      const response = await clientDashboardApi.getMyBankAccounts();
      // UC-5: Filtrer seulement les comptes ouverts pour les virements
      const openAccounts = response.filter(account => account.accountStatus === 'OPENED');
      setAccounts(openAccounts);

      // UC-5: RIB affiché par défaut - premier compte ouvert
      if (openAccounts.length > 0) {
        setFormData(prev => ({
          ...prev,
          ribFrom: openAccounts[0].rib
        }));
      }
    } catch (error) {
      showError(error.message);
      console.error('Error loading accounts:', error);
    } finally {
      setIsLoadingAccounts(false);
    }
  }, [showError]);

  // Load user's bank accounts
  useEffect(() => {
    loadBankAccounts();
  }, [loadBankAccounts]);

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

    // Clear transfer result when form changes
    if (transferResult) {
      setTransferResult(null);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    const ribFromError = validators.required(formData.ribFrom, 'Compte source');
    if (ribFromError) newErrors.ribFrom = ribFromError;

    const ribToError = validators.required(formData.ribTo, 'RIB destinataire') ||
                     validators.rib(formData.ribTo);
    if (ribToError) newErrors.ribTo = ribToError;

    // Check if source and destination are different
    if (formData.ribFrom === formData.ribTo) {
      newErrors.ribTo = 'Le compte destinataire doit être différent du compte source';
    }

    const amountError = validators.required(formData.amount, 'Montant') ||
                       validators.amount(formData.amount);
    if (amountError) newErrors.amount = amountError;

    const motifError = validators.required(formData.motif, 'Motif');
    if (motifError) newErrors.motif = motifError;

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
      const transferData = {
        ribFrom: formData.ribFrom,
        ribTo: formData.ribTo,
        amount: parseFloat(formData.amount),
        username: user,
        motif: formData.motif || 'Virement bancaire'
      };

      const response = await transactionApi.createWireTransfer(transferData);

      setTransferResult({
        success: true,
        message: 'Virement effectué avec succès',
        transferData,
        response,
        timestamp: new Date()
      });

      showSuccess('Virement effectué avec succès');

      // Reset form
      setFormData({
        ribFrom: accounts.length > 0 ? accounts[0].rib : '',
        ribTo: '',
        amount: '',
        motif: ''
      });

    } catch (error) {
      setTransferResult({
        success: false,
        message: error.message,
        timestamp: new Date()
      });
      showError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      ribFrom: accounts.length > 0 ? accounts[0].rib : '',
      ribTo: '',
      amount: '',
      motif: ''
    });
    setErrors({});
    setTransferResult(null);
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MAD'
    }).format(amount || 0);
  };

  const getSelectedAccount = () => {
    return accounts.find(account => account.rib === formData.ribFrom);
  };

  const formatRib = (value) => {
    return value.replace(/[^A-Z0-9]/g, '').toUpperCase();
  };

  const handleRibToChange = (e) => {
    const formatted = formatRib(e.target.value);
    setFormData(prev => ({
      ...prev,
      ribTo: formatted
    }));

    if (errors.ribTo) {
      setErrors(prev => ({
        ...prev,
        ribTo: ''
      }));
    }
  };

  if (isLoadingAccounts) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-muted">Chargement de vos comptes...</p>
        </div>
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <div className="card border-0" style={{ borderRadius: '20px' }}>
              <div className="card-body text-center py-5">
                <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-4" style={{
                  width: '100px',
                  height: '100px',
                  background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)'
                }}>
                  <i className="fas fa-exclamation-triangle" style={{ fontSize: '2.5rem', color: '#f59e0b' }}></i>
                </div>
                <h4 className="text-muted mb-2">Aucun compte disponible</h4>
                <p className="text-muted mb-4">
                  Vous n'avez aucun compte ouvert pour effectuer un virement.<br />
                  Contactez votre conseiller.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          {/* Header Card */}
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
                  <i className="fas fa-paper-plane text-white" style={{ fontSize: '1.5rem' }}></i>
                </div>
                <div className="text-white">
                  <h3 className="mb-0 fw-bold">Nouveau virement</h3>
                  <p className="mb-0 opacity-75 small">Transférez des fonds en toute sécurité</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0" style={{ borderRadius: '20px' }}>
            <div className="card-body p-4">
              {/* Transfer Result */}
              {transferResult && (
                <div className={`p-4 rounded-3 mb-4 d-flex ${transferResult.success ? 'bg-success' : 'bg-danger'} bg-opacity-10`} style={{
                  borderLeft: `4px solid ${transferResult.success ? '#10b981' : '#ef4444'}`
                }}>
                  <i className={`fas ${transferResult.success ? 'fa-check-circle text-success' : 'fa-exclamation-circle text-danger'} me-3 mt-1`} style={{ fontSize: '1.5rem' }}></i>
                  <div className="flex-grow-1">
                    <strong className={transferResult.success ? 'text-success' : 'text-danger'}>{transferResult.message}</strong>
                    {transferResult.success && transferResult.transferData && (
                      <div className="mt-3 p-3 bg-white rounded-3">
                        <h6 className="fw-bold text-dark mb-2">
                          <i className="fas fa-receipt me-2"></i>
                          Reçu de confirmation
                        </h6>
                        <div className="row small text-muted">
                          <div className="col-md-6 mb-2">
                            <strong>Montant:</strong> {formatAmount(transferResult.transferData.amount)}
                          </div>
                          <div className="col-md-6 mb-2">
                            <strong>Date:</strong> {transferResult.timestamp.toLocaleString('fr-FR')}
                          </div>
                          <div className="col-md-6 mb-2">
                            <strong>De:</strong> <code>{transferResult.transferData.ribFrom}</code>
                          </div>
                          <div className="col-md-6 mb-2">
                            <strong>Vers:</strong> <code>{transferResult.transferData.ribTo}</code>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* Source Account */}
                <div className="row g-4">
                  <div className="col-md-6">
                    <div className="mb-4">
                      <label htmlFor="ribFrom" className="form-label fw-semibold">
                        <i className="fas fa-wallet me-2 text-muted"></i>
                        Compte source *
                      </label>
                      {accounts.length === 1 ? (
                        <div>
                          <input
                            type="text"
                            className="form-control form-control-lg font-monospace"
                            value={formData.ribFrom}
                            disabled
                            style={{ borderRadius: '12px', background: '#f8fafc' }}
                          />
                          <div className="form-text">
                            <i className="fas fa-info-circle me-1"></i>
                            Solde: <strong>{formatAmount(getSelectedAccount()?.amount)}</strong>
                          </div>
                        </div>
                      ) : (
                        <select
                          className={`form-select form-select-lg ${errors.ribFrom ? 'is-invalid' : ''}`}
                          id="ribFrom"
                          name="ribFrom"
                          value={formData.ribFrom}
                          onChange={handleChange}
                          style={{ borderRadius: '12px' }}
                        >
                          <option value="">Sélectionnez un compte</option>
                          {accounts.map((account) => (
                            <option key={account.rib} value={account.rib}>
                              {account.rib} - {formatAmount(account.amount)}
                            </option>
                          ))}
                        </select>
                      )}
                      {errors.ribFrom && (
                        <div className="invalid-feedback">
                          {errors.ribFrom}
                        </div>
                      )}
                      {getSelectedAccount() && accounts.length > 1 && (
                        <div className="form-text">
                          <i className="fas fa-coins me-1"></i>
                          Solde disponible: <strong>{formatAmount(getSelectedAccount().amount)}</strong>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="mb-4">
                      <label htmlFor="amount" className="form-label fw-semibold">
                        <i className="fas fa-money-bill-wave me-2 text-muted"></i>
                        Montant *
                      </label>
                      <div className="input-group input-group-lg">
                        <input
                          type="number"
                          className={`form-control ${errors.amount ? 'is-invalid' : ''}`}
                          id="amount"
                          name="amount"
                          value={formData.amount}
                          onChange={handleChange}
                          placeholder="0.00"
                          min="0.01"
                          step="0.01"
                          style={{ borderRadius: '12px 0 0 12px' }}
                        />
                        <span className="input-group-text fw-semibold" style={{ borderRadius: '0 12px 12px 0', background: '#f1f5f9' }}>MAD</span>
                        {errors.amount && (
                          <div className="invalid-feedback">
                            {errors.amount}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Destination */}
                <div className="row g-4">
                  <div className="col-md-8">
                    <div className="mb-4">
                      <label htmlFor="ribTo" className="form-label fw-semibold">
                        <i className="fas fa-university me-2 text-muted"></i>
                        RIB destinataire *
                      </label>
                      <input
                        type="text"
                        className={`form-control form-control-lg font-monospace ${errors.ribTo ? 'is-invalid' : ''}`}
                        id="ribTo"
                        name="ribTo"
                        value={formData.ribTo}
                        onChange={handleRibToChange}
                        placeholder="Exemple: FR1420041010050500013M02606"
                        maxLength="34"
                        style={{ borderRadius: '12px', letterSpacing: '1px' }}
                      />
                      {errors.ribTo && (
                        <div className="invalid-feedback">
                          {errors.ribTo}
                        </div>
                      )}
                      <div className="form-text">
                        <i className="fas fa-info-circle me-1"></i>
                        RIB du bénéficiaire (20 à 34 caractères)
                      </div>
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="mb-4">
                      <label htmlFor="motif" className="form-label fw-semibold">
                        <i className="fas fa-comment-alt me-2 text-muted"></i>
                        Motif *
                      </label>
                      <input
                        type="text"
                        className={`form-control form-control-lg ${errors.motif ? 'is-invalid' : ''}`}
                        id="motif"
                        name="motif"
                        value={formData.motif}
                        onChange={handleChange}
                        placeholder="Ex: Remboursement..."
                        maxLength="100"
                        style={{ borderRadius: '12px' }}
                      />
                      {errors.motif && (
                        <div className="invalid-feedback">
                          {errors.motif}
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
                        Traitement...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-paper-plane me-2"></i>
                        Effectuer le virement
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

export default NewTransfer;
