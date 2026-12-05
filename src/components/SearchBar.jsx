import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Home, IndianRupee } from 'lucide-react';
import { SOUTH_INDIAN_LOCATIONS, PROPERTY_CATEGORIES } from '../data/mockProperties';

export const SearchBar = ({ initialValues = {} }) => {
  const navigate = useNavigate();
  const [status, setStatus] = useState(initialValues.status || 'All');
  const [location, setLocation] = useState(initialValues.location || 'All');
  const [propertyType, setPropertyType] = useState(initialValues.propertyType || 'All');
  const [priceRange, setPriceRange] = useState(initialValues.priceRange || 'All');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();

    if (status && status !== 'All') params.set('status', status);
    if (location && location !== 'All') params.set('city', location);
    if (propertyType && propertyType !== 'All') params.set('propertyType', propertyType);
    if (priceRange && priceRange !== 'All') params.set('priceRange', priceRange);

    navigate(`/properties?${params.toString()}`);
  };

  return (
    <div className="hero-search-container">
      <div className="search-tabs">
        <button type="button" className={`search-tab ${status === 'All' ? 'active' : ''}`} onClick={() => setStatus('All')}>
          All Properties
        </button>
        <button type="button" className={`search-tab ${status === 'For Sale' ? 'active' : ''}`} onClick={() => setStatus('For Sale')}>
          Buy Property
        </button>
        <button type="button" className={`search-tab ${status === 'For Rent' ? 'active' : ''}`} onClick={() => setStatus('For Rent')}>
          Rent Property
        </button>
      </div>

      <form onSubmit={handleSearchSubmit} className="search-form-grid">
        <div className="search-field">
          <label className="search-label"><MapPin size={15} /><span>City / Locality</span></label>
          <select className="search-select" value={location} onChange={(e) => setLocation(e.target.value)}>
            <option value="All">All 21 Destinations</option>
            <optgroup label="Srikakulam District & Head Office Hub">
              <option value="Korasavada">Korasavada / Srikakulam</option>
              <option value="Tekkali">Tekkali</option>
              <option value="Narasannapeta">Narasannapeta</option>
              <option value="Hiramandalam">Hiramandalam</option>
            </optgroup>
            <optgroup label="Andhra Pradesh">
              {SOUTH_INDIAN_LOCATIONS.filter(l => l.region === 'Andhra Pradesh' && l.city !== 'Korasavada').map(l => (
                <option key={l.city} value={l.city}>{l.displayName}</option>
              ))}
            </optgroup>
            <optgroup label="Telangana">
              {SOUTH_INDIAN_LOCATIONS.filter(l => l.region === 'Telangana').map(l => (
                <option key={l.city} value={l.city}>{l.displayName}</option>
              ))}
            </optgroup>
            <optgroup label="Other South India">
              {SOUTH_INDIAN_LOCATIONS.filter(l => l.region === 'Other South India').map(l => (
                <option key={l.city} value={l.city}>{l.displayName}</option>
              ))}
            </optgroup>
          </select>
        </div>

        <div className="search-field">
          <label className="search-label"><Home size={15} /><span>Property Type</span></label>
          <select className="search-select" value={propertyType} onChange={(e) => setPropertyType(e.target.value)}>
            <option value="All">All 12 Property Types</option>
            {PROPERTY_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>

        <div className="search-field">
          <label className="search-label"><IndianRupee size={15} /><span>Price Tier (INR)</span></label>
          <select className="search-select" value={priceRange} onChange={(e) => setPriceRange(e.target.value)}>
            <option value="All">Any Price Range</option>
            <option value="under-5l">Below ₹5 Lakhs</option>
            <option value="5l-10l">₹5 Lakhs – ₹10 Lakhs</option>
            <option value="10l-20l">₹10 Lakhs – ₹20 Lakhs</option>
            <option value="20l-50l">₹20 Lakhs – ₹50 Lakhs</option>
            <option value="50l-1cr">₹50 Lakhs – ₹1 Crore</option>
            <option value="1cr-plus">Above ₹1 Crore</option>
          </select>
        </div>

        <div className="search-btn-field">
          <button type="submit" className="btn btn-primary search-submit-btn">
            <Search size={17} /><span>Search</span>
          </button>
        </div>
      </form>
    </div>
  );
};
