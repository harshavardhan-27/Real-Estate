import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { INITIAL_PROPERTIES } from '../data/mockProperties';

const PropertyContext = createContext();

const STORAGE_KEY = 'arunodaya_properties_v11';
const TOKEN_STORAGE_KEY = 'arunodaya_auth_token_v1';
const API_BASE = '/api/properties';

export const PropertyProvider = ({ children }) => {
  const [properties, setProperties] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return INITIAL_PROPERTIES;
  });

  const [adminProperties, setAdminProperties] = useState([]);
  const [loading, setLoading] = useState(false);

  const getAuthHeaders = () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
  };

  // Public approved properties
  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(API_BASE);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setProperties(data);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        }
      }
    } catch (e) {
      console.log('Running in offline cache mode.');
    } finally {
      setLoading(false);
    }
  }, []);

  // All properties (Approved, Pending, Rejected) for Admin Portal
  const fetchAllPropertiesAdmin = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}?includeAll=true`, {
        headers: getAuthHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setAdminProperties(data);
        }
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const addProperty = async (newProp) => {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(newProp)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to add property');
    }
    await fetchProperties();
    await fetchAllPropertiesAdmin();
    return data;
  };

  const updateProperty = async (id, updatedFields) => {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updatedFields)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to update property');
    }
    await fetchProperties();
    await fetchAllPropertiesAdmin();
    return data;
  };

  const updateApprovalStatus = async (id, approvalStatus) => {
    const res = await fetch(`${API_BASE}/${id}/approval`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ approvalStatus })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to update approval status');
    }
    await fetchProperties();
    await fetchAllPropertiesAdmin();
    return data;
  };

  const deleteProperty = async (id) => {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Failed to delete property');
    }
    await fetchProperties();
    await fetchAllPropertiesAdmin();
  };

  const getPropertyById = (id) => {
    return properties.find(prop => String(prop.id) === String(id)) ||
      adminProperties.find(prop => String(prop.id) === String(id));
  };

  return (
    <PropertyContext.Provider
      value={{
        properties,
        adminProperties,
        loading,
        fetchProperties,
        fetchAllPropertiesAdmin,
        addProperty,
        updateProperty,
        updateApprovalStatus,
        deleteProperty,
        getPropertyById
      }}
    >
      {children}
    </PropertyContext.Provider>
  );
};

export const useProperties = () => {
  const context = useContext(PropertyContext);
  if (!context) {
    throw new Error('useProperties must be used within a PropertyProvider');
  }
  return context;
};
