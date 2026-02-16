import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('🚨 ErrorBoundary caught an error:', error, errorInfo);
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{
          background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 50%, #fef3c7 100%)'
        }}>
          <div className="card border-0" style={{ maxWidth: '600px', borderRadius: '24px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)' }}>
            <div className="card-body p-5 text-center">
              <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-4" style={{
                width: '100px',
                height: '100px',
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                boxShadow: '0 10px 40px rgba(239, 68, 68, 0.3)'
              }}>
                <i className="fas fa-exclamation-triangle text-white" style={{ fontSize: '2.5rem' }}></i>
              </div>
              <h2 className="fw-bold mb-3" style={{ color: '#b91c1c' }}>Oops! Une erreur s'est produite</h2>
              <p className="text-muted mb-4 fs-6">
                L'application a rencontré un problème inattendu.
                Veuillez rafraîchir la page ou vous reconnecter.
              </p>

              {process.env.NODE_ENV === 'development' && this.state.error && (
                <div className="p-4 rounded-3 text-start mb-4" style={{
                  maxHeight: '200px',
                  overflow: 'auto',
                  background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(220, 38, 38, 0.1) 100%)',
                  borderLeft: '4px solid #ef4444'
                }}>
                  <strong className="text-danger">Erreur:</strong> {this.state.error.toString()}
                  <br />
                  <small className="text-muted">
                    {this.state.errorInfo?.componentStack}
                  </small>
                </div>
              )}

              <div className="d-flex gap-3 justify-content-center">
                <button
                  className="btn btn-lg text-white px-4"
                  onClick={() => window.location.reload()}
                  style={{
                    background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 15px rgba(30, 58, 95, 0.3)'
                  }}
                >
                  <i className="fas fa-sync-alt me-2"></i>
                  Rafraîchir la page
                </button>
                <button
                  className="btn btn-lg px-4"
                  onClick={() => {
                    localStorage.clear();
                    window.location.href = '/login';
                  }}
                  style={{
                    background: 'transparent',
                    border: '2px solid #e2e8f0',
                    borderRadius: '12px',
                    color: '#64748b'
                  }}
                >
                  <i className="fas fa-sign-out-alt me-2"></i>
                  Se reconnecter
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

