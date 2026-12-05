import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const FavoritesContext = createContext();

const STORAGE_PREFIX = 'arunodaya_favorites_';
const API_BASE = '/api/favorites';

export const FavoritesProvider = ({ children }) => {
  const { currentUser, token } = useAuth();
  const userScopeKey = `${STORAGE_PREFIX}${currentUser?.id || 'guest'}`;

  const [favoriteIds, setFavoriteIds] = useState([]);

  const fetchFavorites = useCallback(async () => {
    if (!token || !currentUser?.id) {
      try {
        const saved = localStorage.getItem(userScopeKey);
        setFavoriteIds(saved ? JSON.parse(saved) : []);
      } catch {
        setFavoriteIds([]);
      }
      return;
    }

    try {
      const res = await fetch(API_BASE, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.favoriteIds)) {
          setFavoriteIds(data.favoriteIds);
          localStorage.setItem(userScopeKey, JSON.stringify(data.favoriteIds));
          return;
        }
      }
    } catch {}
    try {
      const saved = localStorage.getItem(userScopeKey);
      setFavoriteIds(saved ? JSON.parse(saved) : []);
    } catch {
      setFavoriteIds([]);
    }
  }, [token, currentUser?.id, userScopeKey]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const toggleFavorite = async (propertyId) => {
    setFavoriteIds(prev => {
      const exists = prev.includes(propertyId);
      const next = exists ? prev.filter(id => id !== propertyId) : [...prev, propertyId];
      try { localStorage.setItem(userScopeKey, JSON.stringify(next)); } catch {}
      return next;
    });

    if (token && currentUser?.id) {
      try {
        await fetch(`${API_BASE}/${propertyId}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch {}
    }
  };

  const removeFavorite = async (propertyId) => {
    setFavoriteIds(prev => {
      const next = prev.filter(id => id !== propertyId);
      try { localStorage.setItem(userScopeKey, JSON.stringify(next)); } catch {}
      return next;
    });
    if (token && currentUser?.id) {
      try {
        await fetch(`${API_BASE}/${propertyId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch {}
    }
  };

  const clearFavorites = async () => {
    setFavoriteIds([]);
    try { localStorage.setItem(userScopeKey, '[]'); } catch {}
    if (token && currentUser?.id) {
      try {
        await fetch(API_BASE, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch {}
    }
  };

  const isFavorite = (propertyId) => favoriteIds.includes(propertyId);

  return (
    <FavoritesContext.Provider
      value={{
        favoriteIds,
        toggleFavorite,
        removeFavorite,
        clearFavorites,
        isFavorite,
        fetchFavorites,
        favoritesCount: favoriteIds.length
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
