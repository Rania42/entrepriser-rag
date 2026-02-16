import React from 'react';

const AccountCard = ({ account, isSelected = false, onSelect = null }) => {
  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MAD'
    }).format(amount || 0);
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'OPENED': { class: 'bg-success', text: 'Ouvert' },
      'CLOSED': { class: 'bg-danger', text: 'Fermé' },
      'BLOCKED': { class: 'bg-warning text-dark', text: 'Bloqué' }
    };

    const statusInfo = statusMap[status] || { class: 'bg-secondary', text: status };

    return (
      <span className={`badge ${statusInfo.class}`}>
        {statusInfo.text}
      </span>
    );
  };

  const handleClick = () => {
    if (onSelect) {
      onSelect(account);
    }
  };

  return (
    <div
      className={`card h-100 ${onSelect ? 'cursor-pointer' : ''}`}
      onClick={handleClick}
      style={{
        cursor: onSelect ? 'pointer' : 'default',
        borderRadius: '20px',
        border: isSelected ? '3px solid #1e3a5f' : '2px solid #e2e8f0',
        background: isSelected
          ? 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)'
          : 'white',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: isSelected
          ? '0 10px 40px rgba(30, 58, 95, 0.15)'
          : '0 4px 6px rgba(0, 0, 0, 0.05)'
      }}
    >
      {/* Gradient Header Strip */}
      <div style={{
        height: '6px',
        background: account.accountStatus === 'OPENED'
          ? 'linear-gradient(90deg, #10b981 0%, #059669 100%)'
          : account.accountStatus === 'BLOCKED'
            ? 'linear-gradient(90deg, #ef4444 0%, #dc2626 100%)'
            : 'linear-gradient(90deg, #6b7280 0%, #4b5563 100%)',
        borderRadius: '20px 20px 0 0'
      }}></div>

      <div className="card-body p-4">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div className="d-flex align-items-center">
            <div className="rounded-circle d-flex align-items-center justify-content-center me-3" style={{
              width: '48px',
              height: '48px',
              background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
              boxShadow: '0 4px 12px rgba(30, 58, 95, 0.3)'
            }}>
              <i className="fas fa-credit-card text-white"></i>
            </div>
            <div>
              <h6 className="mb-0 fw-bold text-dark">Compte Courant</h6>
              <small className="text-muted">Finora Bank</small>
            </div>
          </div>
          {getStatusBadge(account.accountStatus)}
        </div>

        <div className="mb-4">
          <small className="text-muted fw-semibold text-uppercase" style={{ fontSize: '0.7rem', letterSpacing: '0.05em' }}>RIB</small>
          <div className="font-monospace fw-bold mt-1" style={{
            fontSize: '0.95rem',
            color: '#1e3a5f',
            letterSpacing: '0.5px',
            background: '#f1f5f9',
            padding: '0.5rem 0.75rem',
            borderRadius: '8px'
          }}>
            {account.rib}
          </div>
        </div>

        <div className="mb-3">
          <small className="text-muted fw-semibold text-uppercase" style={{ fontSize: '0.7rem', letterSpacing: '0.05em' }}>Solde disponible</small>
          <div className={`mt-1 fw-bold ${account.amount >= 0 ? 'text-success' : 'text-danger'}`} style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
            {formatAmount(account.amount)}
          </div>
        </div>

        {account.createdAt && (
          <div className="mb-2">
            <div className="d-flex align-items-center text-muted" style={{ fontSize: '0.8rem' }}>
              <i className="fas fa-calendar-alt me-2"></i>
              Ouvert le {new Date(account.createdAt).toLocaleDateString('fr-FR')}
            </div>
          </div>
        )}

        {account.customer && (
          <div className="mt-4 pt-3" style={{ borderTop: '1px dashed #e2e8f0' }}>
            <div className="d-flex align-items-center">
              <div className="rounded-circle bg-light d-flex align-items-center justify-content-center me-2" style={{ width: '32px', height: '32px' }}>
                <i className="fas fa-user text-muted" style={{ fontSize: '0.8rem' }}></i>
              </div>
              <div>
                <div className="fw-semibold text-dark" style={{ fontSize: '0.9rem' }}>
                  {account.customer.firstname} {account.customer.lastname}
                </div>
                {account.customer.identityRef && (
                  <small className="text-muted">ID: {account.customer.identityRef}</small>
                )}
              </div>
            </div>
          </div>
        )}

        {isSelected && (
          <div className="mt-3 pt-3" style={{ borderTop: '1px solid #e2e8f0' }}>
            <div className="d-flex align-items-center justify-content-center text-primary fw-semibold">
              <i className="fas fa-check-circle me-2"></i>
              Compte sélectionné
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AccountCard;
