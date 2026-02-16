// JWT utility functions
export const jwtUtils = {
  // Parse JWT token to get payload
  parseToken: (token) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('Error parsing token:', error);
      return null;
    }
  },

  // Check if token is expired
  isTokenExpired: (token) => {
    if (!token) return true;

    try {
      const payload = jwtUtils.parseToken(token);
      if (!payload || !payload.exp) return true;

      const currentTime = Date.now() / 1000;
      return payload.exp < currentTime;
    } catch (error) {
      console.error('Error checking token expiration:', error);
      return true;
    }
  },

  // Get username from token
  getUsernameFromToken: (token) => {
    const payload = jwtUtils.parseToken(token);
    return payload?.sub || payload?.username || null;
  },

  // Get roles from token
  getRolesFromToken: (token) => {
    const payload = jwtUtils.parseToken(token);
    return payload?.roles || payload?.authorities || [];
  },

  // Get token expiration date
  getTokenExpiration: (token) => {
    const payload = jwtUtils.parseToken(token);
    if (!payload || !payload.exp) return null;
    return new Date(payload.exp * 1000);
  }
};
