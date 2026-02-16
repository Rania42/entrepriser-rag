import React, { useState } from 'react';
import clientDashboardApi from '../api/clientDashboardApi';
import { useToasts } from './Toasts';

const TransactionTable = ({ transactions = [], isLoading = false, emptyMessage = "Aucune opération disponible" }) => {
  const { showSuccess, showError } = useToasts();
  const [downloadingId, setDownloadingId] = useState(null);

  const handleDownloadReceipt = async (transactionId) => {
    if (!transactionId) {
      showError('ID de transaction invalide');
      return;
    }

    setDownloadingId(transactionId);
    try {
      showSuccess('Génération du reçu en cours...');
      const response = await clientDashboardApi.downloadTransactionReceipt(transactionId);

      if (response.success && response.filename) {
        await clientDashboardApi.downloadPdf(response.filename);
        showSuccess('Reçu téléchargé avec succès');
      } else if (response.error) {
        showError(response.error);
      } else {
        showError('Erreur lors de la génération du reçu');
      }
    } catch (error) {
      console.error('Erreur téléchargement PDF:', error);
      showError(error.message || 'Erreur lors du téléchargement du reçu');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleViewReceipt = async (transactionId) => {
    if (!transactionId) {
      showError('ID de transaction invalide');
      return;
    }

    setDownloadingId(transactionId);
    try {
      showSuccess('Génération de l\'aperçu en cours...');
      const response = await clientDashboardApi.downloadTransactionReceipt(transactionId);

      if (response.success && response.filename) {
        // Ouvrir le PDF dans un nouvel onglet
        const pdfUrl = `http://localhost:8080/api/rest/pdf/download/${response.filename}`;
        window.open(pdfUrl, '_blank');
        showSuccess('Aperçu ouvert dans un nouvel onglet');
      } else if (response.error) {
        showError(response.error);
      } else {
        showError('Erreur lors de la génération de l\'aperçu');
      }
    } catch (error) {
      console.error('Erreur visualisation PDF:', error);
      showError(error.message || 'Erreur lors de la visualisation du reçu');
    } finally {
      setDownloadingId(null);
    }
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MAD'
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTransactionBadge = (type) => {
    const typeMap = {
      'CREDIT': {
        bg: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        text: 'Crédit',
        icon: 'fas fa-arrow-down'
      },
      'DEBIT': {
        bg: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
        text: 'Débit',
        icon: 'fas fa-arrow-up'
      }
    };

    const typeInfo = typeMap[type] || { bg: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)', text: type, icon: 'fas fa-exchange-alt' };

    return (
      <span
        className="badge d-inline-flex align-items-center px-3 py-2"
        style={{
          background: typeInfo.bg,
          borderRadius: '20px',
          fontSize: '0.75rem',
          fontWeight: '600'
        }}
      >
        <i className={`${typeInfo.icon} me-1`} style={{ fontSize: '0.7rem' }}></i>
        {typeInfo.text}
      </span>
    );
  };

  const getTransactionDescription = (transaction) => {
    if (transaction.transactionType === 'CREDIT') {
      return `Virement en votre faveur de ${transaction.user?.username || 'N/A'}`;
    } else if (transaction.transactionType === 'DEBIT') {
      return `Virement émis vers ${transaction.bankAccount?.rib || 'N/A'}`;
    }
    return 'Opération bancaire';
  };

  if (isLoading) {
    return (
      <div className="table-responsive">
        <table className="table table-striped">
          <thead className="table-dark">
            <tr>
              <th>Date</th>
              <th>Intitulé</th>
              <th>Type</th>
              <th className="text-end">Montant</th>
            </tr>
          </thead>
          <tbody>
            {[...Array(5)].map((_, index) => (
              <tr key={index}>
                <td>
                  <div className="placeholder-glow">
                    <span className="placeholder col-8"></span>
                  </div>
                </td>
                <td>
                  <div className="placeholder-glow">
                    <span className="placeholder col-10"></span>
                  </div>
                </td>
                <td>
                  <div className="placeholder-glow">
                    <span className="placeholder col-6"></span>
                  </div>
                </td>
                <td>
                  <div className="placeholder-glow">
                    <span className="placeholder col-8"></span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (!transactions || transactions.length === 0) {
    return (
      <div className="text-center py-5">
        <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-4" style={{
          width: '80px',
          height: '80px',
          background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)'
        }}>
          <i className="fas fa-receipt text-muted" style={{ fontSize: '2rem' }}></i>
        </div>
        <h5 className="text-muted mb-2">{emptyMessage}</h5>
        <p className="text-muted small mb-0">Les transactions apparaîtront ici</p>
      </div>
    );
  }

  return (
    <div className="table-responsive" style={{ borderRadius: '12px', overflow: 'hidden' }}>
      <table className="table table-hover mb-0">
        <thead style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)' }}>
          <tr>
            <th className="text-white border-0 py-3 px-4" style={{ fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <i className="fas fa-calendar-alt me-2"></i>Date
            </th>
            <th className="text-white border-0 py-3" style={{ fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <i className="fas fa-file-alt me-2"></i>Intitulé
            </th>
            <th className="text-white border-0 py-3" style={{ fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <i className="fas fa-tag me-2"></i>Type
            </th>
            <th className="text-white border-0 py-3 text-end" style={{ fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <i className="fas fa-coins me-2"></i>Montant
            </th>
            <th className="text-white border-0 py-3 text-center" style={{ fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <i className="fas fa-cog me-2"></i>Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction, index) => (
            <tr key={transaction.id || index} style={{
              borderLeft: transaction.transactionType === 'CREDIT'
                ? '4px solid #10b981'
                : '4px solid #ef4444',
              transition: 'all 0.2s ease'
            }}>
              <td className="py-3 px-4 align-middle">
                <div className="d-flex flex-column">
                  <span className="fw-semibold" style={{ fontSize: '0.9rem' }}>
                    {formatDate(transaction.createdAt).split(' ')[0]}
                  </span>
                  <small className="text-muted">{formatDate(transaction.createdAt).split(' ')[1]}</small>
                </div>
              </td>
              <td className="py-3 align-middle">
                <div className="d-flex flex-column">
                  <span className="fw-medium" style={{ fontSize: '0.9rem' }}>{getTransactionDescription(transaction)}</span>
                  {transaction.user && (
                    <small className="text-muted">
                      <i className="fas fa-user me-1"></i>
                      {transaction.user.firstname} {transaction.user.lastname}
                    </small>
                  )}
                </div>
              </td>
              <td className="py-3 align-middle">
                {getTransactionBadge(transaction.transactionType)}
              </td>
              <td className="py-3 text-end align-middle">
                <span
                  className="fw-bold"
                  style={{
                    fontSize: '1rem',
                    color: transaction.transactionType === 'CREDIT' ? '#059669' : '#dc2626'
                  }}
                >
                  {transaction.transactionType === 'CREDIT' ? '+' : '-'}{formatAmount(Math.abs(transaction.amount || 0))}
                </span>
              </td>
              <td className="py-3 text-center align-middle">
                <div className="btn-group" role="group">
                  <button
                    type="button"
                    className="btn btn-sm d-flex align-items-center justify-content-center"
                    onClick={() => handleDownloadReceipt(transaction.id)}
                    title="Télécharger le reçu PDF"
                    disabled={!transaction.id || downloadingId === transaction.id}
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '8px 0 0 8px',
                      background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
                      border: 'none',
                      color: 'white'
                    }}
                  >
                    {downloadingId === transaction.id ? (
                      <i className="fas fa-spinner fa-spin"></i>
                    ) : (
                      <i className="fas fa-file-pdf"></i>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm d-flex align-items-center justify-content-center"
                    onClick={() => handleViewReceipt(transaction.id)}
                    title="Voir le reçu PDF"
                    disabled={!transaction.id || downloadingId === transaction.id}
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '0 8px 8px 0',
                      background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                      border: 'none',
                      color: 'white'
                    }}
                  >
                    <i className="fas fa-eye"></i>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionTable;
