import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, adminAuth } from '../services/api';

// Create the context with a default value
const AuthContext = createContext({
  currentUser: null,
  login: () => {},
  register: () => {},
  logout: () => {},
  isAuthenticated: false,
  loading: true
});

// Export the hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const logoutTimerRef = React.useRef(null);

  // Helper to clear any existing logout timer
  const clearLogoutTimer = () => {
    if (logoutTimerRef.current) {
      clearTimeout(logoutTimerRef.current);
      logoutTimerRef.current = null;
    }
  };

  // Set a timer to auto-logout after 10 minutes
  const setLogoutTimer = () => {
    clearLogoutTimer();
    logoutTimerRef.current = setTimeout(() => {
      logout();
      // Optionally, show a message or notification here
    }, 10 * 60 * 1000); // 10 minutes
  };

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const adminToken = localStorage.getItem('adminToken');
        const userToken = localStorage.getItem('token');
        if (adminToken) {
          // Admin session
          const admin = await adminAuth.getCurrentAdmin();
          setCurrentUser({ ...admin, role: 'admin' });
          setLogoutTimer();
        } else if (userToken) {
          // User session
          const storedUser = localStorage.getItem('user');
          if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            const user = await auth.getCurrentUser(parsedUser.role);
            setCurrentUser(user);
            setLogoutTimer();
          } else {
            setCurrentUser(null);
            clearLogoutTimer();
          }
        } else {
          setCurrentUser(null);
          clearLogoutTimer();
        }
      } catch (error) {
        setCurrentUser(null);
        clearLogoutTimer();
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
    // Clear timer on unmount
    return () => clearLogoutTimer();
  }, []);

  const login = async (email, password, role) => {
    try {
      setLoading(true);
      const response = await auth.login(email, password, role);
      setCurrentUser(response.user);
      setLogoutTimer();
      return response;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const adminLogin = async (email, password) => {
    try {
      setLoading(true);
      const response = await adminAuth.login(email, password);
      setCurrentUser({ ...response.admin, role: 'admin' });
      setLogoutTimer();
      return response;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      const response = await auth.register(userData);
      setCurrentUser(response.user);
      setLogoutTimer();
      return response;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setLoading(true);
    auth.logout();
    adminAuth.logout();
    setCurrentUser(null);
    clearLogoutTimer();
    setLoading(false);
  };

  const value = {
    currentUser,
    setCurrentUser,
    login,
    adminLogin,
    register,
    logout,
    loading,
    isAuthenticated: !!currentUser && (!!localStorage.getItem('token') || !!localStorage.getItem('adminToken')),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 