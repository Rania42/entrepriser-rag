import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './auth/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import Login from './auth/Login';
import Forbidden from './auth/Forbidden';
import ChangePassword from './auth/ChangePassword';
import AddCustomer from './pages/agent/AddCustomer';
import AddBankAccount from './pages/agent/AddBankAccount';
import AllTransactions from './pages/agent/AllTransactions';
import ManageBankAccounts from './pages/agent/ManageBankAccounts';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageCustomers from './pages/admin/ManageCustomers';
import CustomerDetails from './pages/admin/CustomerDetails';
import Dashboard from './pages/client/Dashboard';
import NewTransfer from './pages/client/NewTransfer';
import ClientProfile from './pages/client/ClientProfile';
import TransactionsHistory from './pages/client/TransactionsHistory';
import Toasts, { useToasts } from './components/Toasts';
import ErrorBoundary from './components/ErrorBoundary';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './App.css';

// Home redirect component
const HomeRedirect = () => {
  const { isAuthenticated, getRedirectPath, isLoading, roles } = useAuth();

  console.log('🏠 HomeRedirect: isLoading=', isLoading, 'isAuthenticated=', isAuthenticated(), 'roles=', roles);

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Chargement...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated()) {
    console.log('🏠 HomeRedirect: Non authentifié, redirection vers /login');
    return <Navigate to="/login" replace />;
  }

  const redirectPath = getRedirectPath();
  console.log('🏠 HomeRedirect: Redirection vers', redirectPath);
  return <Navigate to={redirectPath} replace />;
};

// Main app component with toasts
const AppContent = () => {
  const { toasts, removeToast } = useToasts();

  return (
    <>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/forbidden" element={<Forbidden />} />

        {/* Protected routes */}
        <Route path="/" element={<HomeRedirect />} />

        <Route
          path="/change-password"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ChangePassword />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Agent routes - UC-1: AGENT_GUICHET pour ajouter client et compte */}
        <Route
          path="/agent/dashboard"
          element={
            <ProtectedRoute allowedRoles={['AGENT_GUICHET', 'ROLE_AGENT_GUICHET', 'ADMIN', 'ROLE_ADMIN']}>
              <MainLayout>
                <AdminDashboard />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/agent/customers"
          element={
            <ProtectedRoute allowedRoles={['AGENT_GUICHET', 'ROLE_AGENT_GUICHET', 'ADMIN', 'ROLE_ADMIN']}>
              <MainLayout>
                <ManageCustomers />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/agent/add-customer"
          element={
            <ProtectedRoute allowedRoles={['AGENT_GUICHET', 'ROLE_AGENT_GUICHET', 'ADMIN', 'ROLE_ADMIN']}>
              <MainLayout>
                <AddCustomer />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/agent/add-bank-account"
          element={
            <ProtectedRoute allowedRoles={['AGENT_GUICHET', 'ROLE_AGENT_GUICHET', 'ADMIN', 'ROLE_ADMIN']}>
              <MainLayout>
                <AddBankAccount />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/agent/transactions"
          element={
            <ProtectedRoute allowedRoles={['AGENT_GUICHET', 'ROLE_AGENT_GUICHET', 'ADMIN', 'ROLE_ADMIN']}>
              <MainLayout>
                <AllTransactions />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/agent/bank-accounts"
          element={
            <ProtectedRoute allowedRoles={['AGENT_GUICHET', 'ROLE_AGENT_GUICHET', 'ADMIN', 'ROLE_ADMIN']}>
              <MainLayout>
                <ManageBankAccounts />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/agent/customers/:identityRef"
          element={
            <ProtectedRoute allowedRoles={['AGENT_GUICHET', 'ROLE_AGENT_GUICHET', 'ADMIN', 'ROLE_ADMIN']}>
              <MainLayout>
                <CustomerDetails />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Client routes - UC-4 et UC-5 */}
        <Route
          path="/client/dashboard"
          element={
            <ProtectedRoute allowedRoles={['CLIENT', 'ROLE_CLIENT']}>
              <MainLayout>
                <Dashboard />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/client/new-transfer"
          element={
            <ProtectedRoute allowedRoles={['CLIENT', 'ROLE_CLIENT']}>
              <MainLayout>
                <NewTransfer />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/client/profile"
          element={
            <ProtectedRoute allowedRoles={['CLIENT', 'ROLE_CLIENT']}>
              <MainLayout>
                <ClientProfile />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/client/transactions"
          element={
            <ProtectedRoute allowedRoles={['CLIENT', 'ROLE_CLIENT']}>
              <MainLayout>
                <TransactionsHistory />
              </MainLayout>
            </ProtectedRoute>
          }
        />


        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Toasts toasts={toasts} removeToast={removeToast} />
    </>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
