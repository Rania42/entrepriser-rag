import React from 'react';

const Loading = ({ message = "Chargement..." }) => {
  return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
      <div className="text-center">
        {/* Animated Logo */}
        <div className="position-relative mb-4">
          <div className="spinner-border text-primary" role="status" style={{
            width: '3.5rem',
            height: '3.5rem',
            borderWidth: '0.2rem'
          }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <div className="position-absolute top-50 start-50 translate-middle">
            <i className="fas fa-university text-primary" style={{ fontSize: '1.25rem' }}></i>
          </div>
        </div>
        <p className="text-muted fw-medium mb-1">{message}</p>
        <small className="text-muted">Veuillez patienter...</small>
      </div>
    </div>
  );
};

export default Loading;
