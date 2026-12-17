
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import { authApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => sessionStorage.getItem('auth_token')
  );

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore and verify an existing session
  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const data = await authApi.getProfile(token);

        if (active) {
          setUser(data.user);

          sessionStorage.setItem(
            'auth_user',
            JSON.stringify(data.user)
          );
        }
      } catch {
        sessionStorage.removeItem('auth_token');
        sessionStorage.removeItem('auth_user');

        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, [token]);

  // Login
  const login = async (credentials) => {
    const data = await authApi.login(credentials);

    sessionStorage.setItem('auth_token', data.token);

    sessionStorage.setItem(
      'auth_user',
      JSON.stringify(data.user)
    );

    setToken(data.token);
    setUser(data.user);

    return data;
  };

  // Logout
  const logout = () => {
    sessionStorage.removeItem('auth_token');
    sessionStorage.removeItem('auth_user');

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        login,
        logout,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === 'admin',
        isEmployee: user?.role === 'employee',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// oxlint-disable-next-line react/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    );
  }

  return context;
}
