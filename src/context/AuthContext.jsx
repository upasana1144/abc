import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const TOKEN_KEY = 'medislot_token';
const USER_KEY = 'medislot_user';
const ROLE_KEY = 'medislot_role';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);
  const [ready, setReady] = useState(false);

  // Restore auth from localStorage so the user stays signed in on refresh
  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    const storedUser = localStorage.getItem(USER_KEY);
    const storedRole = localStorage.getItem(ROLE_KEY);
    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        setRole(storedRole);
      } catch (e) {
        console.warn('Failed to parse stored auth data', e);
        logout();
      }
    }
    setReady(true);
  }, []);

  const logout = () => {
    setToken(null);
    setUser(null);
    setRole(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(ROLE_KEY);
  };

  const login = ({ token: newToken, user: newUser, role: newRole }) => {
    setToken(newToken);
    setUser(newUser);
    setRole(newRole);
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    localStorage.setItem(ROLE_KEY, newRole);
  };

  const value = { user, token, role, login, logout };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}