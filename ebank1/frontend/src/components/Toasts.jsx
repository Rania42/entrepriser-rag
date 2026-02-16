import React, { useEffect } from 'react';

const Toasts = ({ toasts = [], removeToast }) => {
  useEffect(() => {
    toasts.forEach(toast => {
      if (toast.autoHide !== false) {
        const timer = setTimeout(() => {
          removeToast(toast.id);
        }, toast.duration || 5000);

        return () => clearTimeout(timer);
      }
    });
  }, [toasts, removeToast]);

  if (!toasts.length) return null;

  return (
    <div
      className="toast-container position-fixed top-0 end-0 p-3"
      style={{ zIndex: 1055 }}
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="toast show fade"
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
          style={{
            background: toast.type === 'error'
              ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
              : toast.type === 'success'
                ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                : 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
            borderRadius: '16px',
            border: 'none',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)',
            minWidth: '320px',
            overflow: 'hidden'
          }}
        >
          <div className="toast-header border-0 bg-transparent text-white py-3 px-4">
            <div className="d-flex align-items-center justify-content-center rounded-circle me-3" style={{
              width: '32px',
              height: '32px',
              background: 'rgba(255, 255, 255, 0.2)'
            }}>
              <i className={`fas ${
                toast.type === 'success' ? 'fa-check' :
                toast.type === 'error' ? 'fa-times' :
                'fa-info'
              }`} style={{ fontSize: '0.9rem' }}></i>
            </div>
            <strong className="me-auto">
              {toast.type === 'success' ? 'Succès' :
               toast.type === 'error' ? 'Erreur' :
               'Information'}
            </strong>
            <small className="opacity-75">
              {toast.timestamp ? new Date(toast.timestamp).toLocaleTimeString('fr-FR') : 'maintenant'}
            </small>
            <button
              type="button"
              className="btn-close btn-close-white ms-2"
              aria-label="Close"
              onClick={() => removeToast(toast.id)}
            ></button>
          </div>
          <div className="toast-body text-white px-4 pb-3" style={{ paddingLeft: '4.5rem' }}>
            {toast.message}
          </div>
        </div>
      ))}
    </div>
  );
};

// Hook for managing toasts
export const useToasts = () => {
  const [toasts, setToasts] = React.useState([]);

  const addToast = React.useCallback((message, type = 'info', options = {}) => {
    const id = Date.now() + Math.random();
    const toast = {
      id,
      message,
      type,
      timestamp: Date.now(),
      ...options
    };
    setToasts(prev => [...prev, toast]);
    return id;
  }, []);

  const removeToast = React.useCallback((id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const showSuccess = React.useCallback((message, options = {}) => addToast(message, 'success', options), [addToast]);
  const showError = React.useCallback((message, options = {}) => addToast(message, 'error', options), [addToast]);
  const showInfo = React.useCallback((message, options = {}) => addToast(message, 'info', options), [addToast]);

  return {
    toasts,
    addToast,
    removeToast,
    showSuccess,
    showError,
    showInfo
  };
};

export default Toasts;
