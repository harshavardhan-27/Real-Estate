import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const SiteSettingsContext = createContext();

const DEFAULT_SETTINGS = {
  site_name: 'Arunodaya Luxury Real Estate',
  tagline: 'South Indian Residential, Commercial, Plot & Rental Properties',
  admin_display_name: 'Harshavardhan Reddy',
  contact_email: 'info@arunodayarealestate.in',
  contact_phone: '9347440409',
  office_address: 'Brundavana Colony, Kaguvada, Pathapatnam Mandal, Srikakulam District, Andhra Pradesh, India',
  featured_limit: '12',
  allow_public_reviews: 'true',
  maintenance_mode: 'false'
};

export const SiteSettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data === 'object' && Object.keys(data).length > 0) {
          setSettings(prev => ({ ...prev, ...data }));
        }
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const updateSettings = async (updates, token) => {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(updates)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to update website settings');
    }
    if (data.settings) {
      setSettings(prev => ({ ...prev, ...data.settings }));
    }
    return data.settings;
  };

  return (
    <SiteSettingsContext.Provider value={{ settings, fetchSettings, updateSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
};

export const useSiteSettings = () => {
  const context = useContext(SiteSettingsContext);
  if (!context) {
    throw new Error('useSiteSettings must be used within a SiteSettingsProvider');
  }
  return context;
};
