import React from 'react';

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage = 10,
  totalItems = 0
}) => {
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mt-4 gap-3">
      <div className="text-muted small">
        <span className="badge bg-light text-dark px-3 py-2" style={{ borderRadius: '20px' }}>
          <i className="fas fa-list-ol me-2"></i>
          Affichage de <strong>{startItem}</strong> à <strong>{endItem}</strong> sur <strong>{totalItems}</strong> éléments
        </span>
      </div>

      <nav aria-label="Navigation des pages">
        <ul className="pagination mb-0" style={{ gap: '4px' }}>
          <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
            <button
              className="page-link d-flex align-items-center justify-content-center"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Page précédente"
              style={{
                borderRadius: '10px',
                border: 'none',
                width: '40px',
                height: '40px',
                background: currentPage === 1 ? '#f1f5f9' : '#fff',
                boxShadow: currentPage === 1 ? 'none' : '0 2px 4px rgba(0,0,0,0.05)'
              }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: '0.75rem' }}></i>
            </button>
          </li>

          {getPageNumbers().map((page, index) => (
            <li key={index} className={`page-item ${page === '...' ? 'disabled' : ''}`}>
              {page === '...' ? (
                <span className="page-link d-flex align-items-center justify-content-center" style={{
                  borderRadius: '10px',
                  border: 'none',
                  width: '40px',
                  height: '40px',
                  background: 'transparent'
                }}>...</span>
              ) : (
                <button
                  className="page-link d-flex align-items-center justify-content-center fw-semibold"
                  onClick={() => onPageChange(page)}
                  style={{
                    borderRadius: '10px',
                    border: 'none',
                    width: '40px',
                    height: '40px',
                    background: page === currentPage
                      ? 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)'
                      : '#fff',
                    color: page === currentPage ? '#fff' : '#1e3a5f',
                    boxShadow: page === currentPage
                      ? '0 4px 12px rgba(30, 58, 95, 0.3)'
                      : '0 2px 4px rgba(0,0,0,0.05)'
                  }}
                >
                  {page}
                </button>
              )}
            </li>
          ))}

          <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
            <button
              className="page-link d-flex align-items-center justify-content-center"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="Page suivante"
              style={{
                borderRadius: '10px',
                border: 'none',
                width: '40px',
                height: '40px',
                background: currentPage === totalPages ? '#f1f5f9' : '#fff',
                boxShadow: currentPage === totalPages ? 'none' : '0 2px 4px rgba(0,0,0,0.05)'
              }}
            >
              <i className="fas fa-chevron-right" style={{ fontSize: '0.75rem' }}></i>
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default Pagination;
