import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

// FIX #5: port aligned with server (.env PORT=8080) — was pointing to 4000
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';
axios.defaults.baseURL = API_BASE;

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [token,   setToken]   = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // Keep Authorization header in sync with token state
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // On mount: validate stored token against server
  useEffect(() => {
    const checkAuth = async () => {
      const stored = localStorage.getItem('token');
      if (!stored) { setLoading(false); return; }

      try {
        // FIX #5: was calling /auth/me — correct path is /api/auth/me
        axios.defaults.headers.common['Authorization'] = `Bearer ${stored}`;
        const res = await axios.get('/api/auth/me');
        setUser(res.data);
        setToken(stored);
      } catch (err) {
        // FIX #8: expired/invalid token — clear it and let PrivateRoute redirect to login
        console.error('Auth check failed:', err.message);
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  // ─── Login ─────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    try {
      // FIX #5: was /auth/login — correct path is /api/auth/login
      const res = await axios.post('/api/auth/login', { email, password });
      const { token: newToken, ...userData } = res.data;
      localStorage.setItem('token', newToken);
      setToken(newToken);
      setUser(userData);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err.response?.data?.message || 'Login failed'
      };
    }
  };

  // ─── Register ──────────────────────────────────────────────────────────────
  const register = async (userData) => {
    try {
      // FIX #5: was /auth/register — correct path is /api/auth/register
      const res = await axios.post('/api/auth/register', userData);
      const { token: newToken, ...user } = res.data;
      localStorage.setItem('token', newToken);
      setToken(newToken);
      setUser(user);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error:
          err.response?.data?.message ||
          err.response?.data?.errors?.[0]?.msg ||
          'Registration failed'
      };
    }
  };

  // ─── Logout ────────────────────────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  // ─── Update user locally (after profile edits) ────────────────────────────
  const updateUser = (data) => setUser((prev) => ({ ...prev, ...data }));

  // ─── Update settings ───────────────────────────────────────────────────────
  // FIX #5: was calling /users/settings — correct path is /api/users/settings
  const updateSettings = async (settings) => {
    try {
      const res = await axios.put('/api/users/settings', settings);
      setUser((prev) => ({ ...prev, settings: res.data }));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || 'Failed to update settings' };
    }
  };

  // ─── Update subscription ───────────────────────────────────────────────────
  const updateSubscription = async (subscription) => {
    try {
      const res = await axios.put('/api/users/subscription', { subscription });
      setUser(res.data);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || 'Failed to update subscription' };
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      register,
      logout,
      updateUser,
      updateSettings,
      updateSubscription,
      isAuthenticated: !!token && !!user,
      isPremium: user?.subscription === 'premium',
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;