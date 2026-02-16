import React, { createContext, useState, useContext, useEffect } from 'react';
import { jwtUtils } from '../utils/jwtUtils';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [roles, setRoles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    console.log('🔐 AuthProvider: Initialisation...');
    try {
      // Check if user is already logged in on app start
      const storedToken = localStorage.getItem('token');
      const storedUsername = localStorage.getItem('username');
      const storedRoles = localStorage.getItem('roles');

      console.log('🔐 AuthProvider: Token trouvé?', !!storedToken);
      console.log('🔐 AuthProvider: Username trouvé?', !!storedUsername);
      console.log('🔐 AuthProvider: Roles trouvés (raw)?', storedRoles);

      if (storedToken && storedUsername) {
        // Verify if token is still valid
        if (!jwtUtils.isTokenExpired(storedToken)) {
          console.log('🔐 AuthProvider: Token valide, restauration de la session');
          setToken(storedToken);
          setUser(storedUsername);

          // Parser les rôles
          let parsedRoles = [];
          if (storedRoles) {
            try {
              parsedRoles = JSON.parse(storedRoles);
              console.log('🔐 AuthProvider: Roles parsés:', parsedRoles);
            } catch (parseError) {
              console.error('🔐 AuthProvider: Erreur parsing des roles:', parseError);
              parsedRoles = [];
            }
          }

          // S'assurer que c'est un tableau avec des éléments
          if (Array.isArray(parsedRoles) && parsedRoles.length > 0) {
            setRoles(parsedRoles);
          } else {
            console.warn('🔐 AuthProvider: Aucun rôle valide trouvé, tentative de récupération depuis le token');
            // Essayer de récupérer les rôles depuis le JWT
            const rolesFromToken = jwtUtils.getRolesFromToken(storedToken);
            console.log('🔐 AuthProvider: Roles depuis le token:', rolesFromToken);
            if (rolesFromToken && rolesFromToken.length > 0) {
              setRoles(rolesFromToken);
              // Mettre à jour le localStorage
              localStorage.setItem('roles', JSON.stringify(rolesFromToken));
            } else {
              setRoles([]);
            }
          }
        } else {
          console.log('🔐 AuthProvider: Token expiré, déconnexion');
          // Token expired, clear storage
          localStorage.removeItem('token');
          localStorage.removeItem('username');
          localStorage.removeItem('roles');
        }
      } else {
        console.log('🔐 AuthProvider: Pas de session stockée');
      }
    } catch (error) {
      console.error('🔐 AuthProvider: Erreur initialisation:', error);
    } finally {
      console.log('🔐 AuthProvider: Fin initialisation, isLoading = false');
      setIsLoading(false);
    }
  }, []);

  const login = (tokenData) => {
    console.log('🔐 AuthProvider: Login avec données brutes:', JSON.stringify(tokenData));
    try {
      const { jwtToken, username, roles: userRoles } = tokenData;

      // Vérifier que les données sont valides
      if (!jwtToken || !username) {
        console.error('🔐 AuthProvider: Données de login invalides - jwtToken:', !!jwtToken, 'username:', !!username);
        return;
      }

      console.log('🔐 AuthProvider: userRoles reçus:', userRoles, 'type:', typeof userRoles);

      // Normaliser les rôles en array
      let normalizedRoles = [];
      if (Array.isArray(userRoles)) {
        normalizedRoles = userRoles;
      } else if (typeof userRoles === 'string') {
        // Si c'est une chaîne, essayer de parser
        try {
          normalizedRoles = JSON.parse(userRoles);
        } catch (e) {
          normalizedRoles = [userRoles];
        }
      }

      // Si toujours pas de rôles, essayer de les extraire du token JWT
      if (normalizedRoles.length === 0) {
        console.warn('🔐 AuthProvider: Pas de rôles dans la réponse, extraction depuis le token JWT');
        const rolesFromToken = jwtUtils.getRolesFromToken(jwtToken);
        console.log('🔐 AuthProvider: Roles extraits du JWT:', rolesFromToken);
        if (rolesFromToken && rolesFromToken.length > 0) {
          normalizedRoles = rolesFromToken;
        }
      }

      console.log('🔐 AuthProvider: Roles normalisés finaux:', normalizedRoles);

      // Store in localStorage
      localStorage.setItem('token', jwtToken);
      localStorage.setItem('username', username);
      localStorage.setItem('roles', JSON.stringify(normalizedRoles));

      console.log('🔐 AuthProvider: Vérification localStorage après sauvegarde:');
      console.log('  - token:', localStorage.getItem('token')?.substring(0, 20) + '...');
      console.log('  - username:', localStorage.getItem('username'));
      console.log('  - roles:', localStorage.getItem('roles'));

      // Update state
      setToken(jwtToken);
      setUser(username);
      setRoles(normalizedRoles);

      console.log('🔐 AuthProvider: Login réussi pour', username, 'avec rôles:', normalizedRoles);
    } catch (error) {
      console.error('🔐 AuthProvider: Erreur login:', error);
    }
  };

  const logout = () => {
    console.log('🔐 AuthProvider: Logout');
    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('roles');

    // Clear state
    setToken(null);
    setUser(null);
    setRoles([]);
  };

  const isAuthenticated = () => {
    const authenticated = token && user && !jwtUtils.isTokenExpired(token);
    return authenticated;
  };

  const hasRole = (role) => {
    if (!Array.isArray(roles)) {
      console.warn('🔐 AuthProvider: roles n\'est pas un array:', roles);
      return false;
    }
    // Normaliser le rôle recherché
    const roleWithPrefix = role.startsWith('ROLE_') ? role : `ROLE_${role}`;
    const roleWithoutPrefix = role.startsWith('ROLE_') ? role.substring(5) : role;

    const has = roles.some(r =>
      r === role ||
      r === roleWithPrefix ||
      r === roleWithoutPrefix ||
      r === `ROLE_${roleWithoutPrefix}`
    );
    console.log('🔐 AuthProvider: hasRole check:', { role, roleWithPrefix, roleWithoutPrefix, roles, has });
    return has;
  };

  const isAdmin = () => {
    const result = hasRole('ADMIN') || hasRole('AGENT_GUICHET');
    console.log('🔐 AuthProvider: isAdmin =', result);
    return result;
  };

  const isAgent = () => {
    const result = hasRole('AGENT_GUICHET');
    console.log('🔐 AuthProvider: isAgent =', result);
    return result;
  };

  const isClient = () => {
    const result = hasRole('CLIENT');
    console.log('🔐 AuthProvider: isClient =', result);
    return result;
  };

  const getRedirectPath = () => {
    console.log('🔐 AuthProvider: getRedirectPath, roles:', roles);

    // Vérifier explicitement les rôles
    const isAdminUser = isAdmin();
    const isAgentUser = isAgent();
    const isClientUser = isClient();

    console.log('🔐 AuthProvider: getRedirectPath checks:', { isAdminUser, isAgentUser, isClientUser });

    // UC-1: Redirection selon les profils
    if (isAdminUser || isAgentUser) {
      console.log('🔐 AuthProvider: Redirection vers /agent/dashboard');
      return '/agent/dashboard';
    }
    if (isClientUser) {
      console.log('🔐 AuthProvider: Redirection vers /client/dashboard');
      return '/client/dashboard';
    }
    // Si aucun rôle reconnu mais authentifié, rediriger vers agent/dashboard par défaut
    // pour éviter la boucle de redirection
    console.log('🔐 AuthProvider: Aucun rôle reconnu, redirection vers /agent/dashboard par défaut');
    return '/agent/dashboard';
  };

  const value = {
    user,
    token,
    roles,
    isLoading,
    login,
    logout,
    isAuthenticated,
    hasRole,
    isAdmin,
    isAgent,
    isClient,
    getRedirectPath
  };

  // Debug: afficher l'état actuel
  console.log('🔐 AuthProvider render:', { user, isLoading, rolesCount: roles?.length });

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
