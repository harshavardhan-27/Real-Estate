import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

const CURRENT_USER_STORAGE_KEY = 'arunodaya_current_user_v1';
const TOKEN_STORAGE_KEY = 'arunodaya_auth_token_v1';

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
      const savedUser = localStorage.getItem(CURRENT_USER_STORAGE_KEY);
      if (savedToken && savedUser) return JSON.parse(savedUser);
    } catch (e) {}
    return null;
  });

  // Verify stored token with backend /api/auth/me on mount
  useEffect(() => {
    if (!token) {
      setCurrentUser(null);
      setAuthLoading(false);
      return;
    }

    let cancelled = false;
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Invalid session');
        return res.json();
      })
      .then((data) => {
        if (!cancelled && data && data.user) {
          setCurrentUser(data.user);
          localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(data.user));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setToken('');
          setCurrentUser(null);
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
        }
      })
      .finally(() => {
        if (!cancelled) setAuthLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = async (identifier, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim(), password })
      });

      const data = await res.json();
      if (res.ok && data.success && data.token && data.user) {
        setToken(data.token);
        setCurrentUser(data.user);
        localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
        localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(data.user));
        return {
          success: true,
          message: data.message || `Signed in successfully! Welcome, ${data.user.name}.`,
          user: data.user,
          token: data.token
        };
      }
      return { success: false, error: data.error || 'Authentication failed.' };
    } catch (e) {
      return { success: false, error: 'Unable to reach authentication server. Ensure backend server is running.' };
    }
  };

  const signup = async (name, email, password, phone = '') => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim().toLowerCase(), password, phone })
      });

      const data = await res.json();
      if (res.ok && data.success && data.token && data.user) {
        setToken(data.token);
        setCurrentUser(data.user);
        localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
        localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(data.user));
        return {
          success: true,
          message: data.message || `Signed in successfully! Welcome, ${data.user.name}.`,
          user: data.user,
          token: data.token
        };
      }
      return { success: false, error: data.error || 'Registration failed.' };
    } catch (e) {
      return { success: false, error: 'Unable to reach authentication server. Ensure backend server is running.' };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        return { success: true, message: data.message };
      }
      return { success: false, error: data.error || 'Failed to update password.' };
    } catch (e) {
      return { success: false, error: 'Network error while updating password.' };
    }
  };

  const logout = async () => {
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch (e) {}
    }
    setToken('');
    setCurrentUser(null);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
  };

  const roleLower = (currentUser?.role || '').toLowerCase();
  const isAdmin = roleLower === 'super admin' || roleLower === 'admin';
  const isSuperAdmin = roleLower === 'super admin';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        token,
        authLoading,
        login,
        signup,
        changePassword,
        logout,
        isAuthenticated: !!currentUser,
        isAdmin,
        isSuperAdmin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
