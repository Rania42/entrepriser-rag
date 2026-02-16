import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';

const ProtectedRoute = ({ children, requiredRole = null, allowedRoles = [] }) => {
  const { isAuthenticated, hasRole, isLoading, roles } = useAuth();
  const location = useLocation();

  console.log('🛡️ ProtectedRoute:', {
    path: location.pathname,
    isLoading,
    isAuthenticated: isAuthenticated(),
    roles,
    requiredRole,
    allowedRoles
  });

  if (isLoading) {
    console.log('🛡️ ProtectedRoute: Chargement en cours...');
    return <Loading />;
  }

  if (!isAuthenticated()) {
    console.log('🛡️ ProtectedRoute: Non authentifié, redirection vers /login');
    // Redirect to login with current location
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Si aucun rôle n'est spécifié, autoriser l'accès (authentifié suffit)
  if (!requiredRole && allowedRoles.length === 0) {
    console.log('🛡️ ProtectedRoute: Pas de rôle requis, accès autorisé');
    return children;
  }

  // Check if specific role is required
  if (requiredRole && !hasRole(requiredRole)) {
    console.log('🛡️ ProtectedRoute: Rôle requis non trouvé:', requiredRole);
    return <Navigate to="/forbidden" replace />;
  }

  // Check if user has any of the allowed roles
  if (allowedRoles.length > 0) {
    const hasAnyAllowedRole = allowedRoles.some(role => hasRole(role));
    if (!hasAnyAllowedRole) {
      console.log('🛡️ ProtectedRoute: Aucun rôle autorisé trouvé. Attendu:', allowedRoles, 'Actuel:', roles);
      // Si l'utilisateur n'a aucun rôle (roles vide), c'est probablement un problème de base de données
      // Afficher un message d'erreur plutôt que de rediriger vers forbidden
      if (!roles || roles.length === 0) {
        console.log('🛡️ ProtectedRoute: Utilisateur sans rôles, problème de base de données');
        return (
          <div className="container mt-5">
            <div className="alert alert-warning">
              <h4 className="alert-heading">
                <i className="fas fa-exclamation-triangle me-2"></i>
                Configuration requise
              </h4>
              <p>Votre compte n'a pas de rôle assigné. Veuillez contacter l'administrateur.</p>
              <hr />
              <p className="mb-0">
                Si vous êtes l'administrateur, redémarrez le serveur backend pour réinitialiser les rôles.
              </p>
            </div>
          </div>
        );
      }
      return <Navigate to="/forbidden" replace />;
    }
    console.log('🛡️ ProtectedRoute: Accès autorisé');
  }

  return children;
};

export default ProtectedRoute;
