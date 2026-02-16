import React, { useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const MainLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="d-flex" style={{ minHeight: '100vh', background: '#f8fafc' }}>
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      {/* Main Content Area */}
      <div
        className="flex-grow-1 d-flex flex-column"
        style={{
          marginLeft: window.innerWidth >= 992 ? '260px' : '0',
          transition: 'margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          minHeight: '100vh'
        }}
      >
        {/* Top Navbar */}
        <Navbar toggleSidebar={toggleSidebar} />

        {/* Page Content */}
        <main className="flex-grow-1" style={{
          background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)',
          paddingTop: '1.5rem'
        }}>
          <div className="container-fluid px-4 pb-4">
            {children}
          </div>
        </main>

        {/* Footer */}
        <footer className="py-3 px-4 text-center" style={{
          background: '#fff',
          borderTop: '1px solid #e2e8f0',
          fontSize: '0.8rem'
        }}>
          <span className="text-muted">
            © 2024 <strong>Finora Bank</strong> - Tous droits réservés
          </span>
        </footer>
      </div>
    </div>
  );
};

export default MainLayout;
