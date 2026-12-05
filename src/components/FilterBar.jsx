import React, { useMemo } from 'react';
import {
  Search,
  RotateCcw,
  LayoutGrid,
  List,
  Home,
  MapPin,
  IndianRupee,
  BedDouble,
  Maximize2
} from 'lucide-react';
import { PROPERTY_CATEGORIES, SOUTH_INDIAN_LOCATIONS } from '../data/mockProperties';

export const FilterBar = ({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  typeFilter,
  setTypeFilter,
  cityFilter,
  setCityFilter,
  minPrice,
  setMinPrice,
  maxPrice,
  setMaxPrice,
  bedroomsFilter,
  setBedroomsFilter,
  areaFilter,
  setAreaFilter,
  categoryFilter,
  setCategoryFilter,
  sortBy,
  setSortBy,
  viewMode,
  setViewMode,
  totalResults,
  visibleCount,
  onSearchSubmit,
  onReset
}) => {
  const sortedLocations = useMemo(
    () => [...SOUTH_INDIAN_LOCATIONS].sort((a, b) => a.displayName.localeCompare(b.displayName)),
    []
  );

  return (
    <form onSubmit={onSearchSubmit} className="filter-bar-wrapper">
      <div className="filter-top-bar">
        <div className="filter-search-box">
          <Search size={18} className="filter-search-icon" />
          <input
            type="text"
            placeholder="Search by city, locality (Korasavada, Srikakulam, Jubilee Hills...), or property name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="filter-search-input"
          />
        </div>

        <div className="filter-sort-wrap">
          <label htmlFor="sort-select" className="filter-sort-label">Sort:</label>
          <select id="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="form-select filter-sort-select">
            <option value="featured">Featured First</option>
            <option value="price-asc">Lowest Price (₹)</option>
            <option value="price-desc">Highest Price (₹)</option>
            <option value="newest">Newest First</option>
            <option value="area-desc">Largest Area (Sq Ft)</option>
          </select>
        </div>

        <div className="filter-controls-right">
          <button type="submit" className="btn btn-primary filter-action-btn">
            <Search size={15} /><span>Search</span>
          </button>
          <button type="button" className="btn btn-secondary filter-action-btn filter-reset-btn" onClick={onReset}>
            <RotateCcw size={15} /><span>Clear Filters</span>
          </button>
          <div className="view-mode-toggle" role="group" aria-label="View Mode">
            <button type="button" className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')} aria-label="Grid View" title="Grid View"><LayoutGrid size={17} /></button>
            <button type="button" className={`view-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')} aria-label="List View" title="List View"><List size={17} /></button>
          </div>
        </div>
      </div>

      {/* Row 1: Destination / City (A-Z), Property Type, Sale / Rent */}
      <div className="filter-secondary-grid filter-row-primary">
        <div className="filter-field">
          <label htmlFor="filter-destination-select" className="filter-field-label"><MapPin size={12} /><span>Destination / City</span></label>
          <select
            id="filter-destination-select"
            value={cityFilter}
            onChange={e => setCityFilter(e.target.value)}
            className="form-select filter-control-select"
          >
            <option value="All">All 21 Destinations</option>
            {sortedLocations.map(l => (
              <option key={l.city} value={l.city}>
                {l.city === 'Korasavada' ? l.displayName : `${l.displayName} (${l.state})`}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-type-select" className="filter-field-label"><Home size={12} /><span>Property Type</span></label>
          <select
            id="filter-type-select"
            value={typeFilter}
            onChange={e => { setTypeFilter(e.target.value); if (categoryFilter !== 'All') setCategoryFilter('All'); }}
            className="form-select filter-control-select"
          >
            <option value="All">All 12 Property Types</option>
            {PROPERTY_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>

        <div className="filter-field">
          <span className="filter-field-label">Sale / Rent</span>
          <div className="filter-pill-group">
            {['All', 'For Sale', 'For Rent'].map((s) => (
              <button key={s} type="button" className={`filter-pill ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Min/Max Price (INR), Bedrooms, Property Area */}
      <div className="filter-secondary-grid filter-row-secondary">
        <div className="filter-field filter-price-field">
          <label className="filter-field-label"><IndianRupee size={12} /><span>Price Range (₹)</span></label>
          <div className="price-inputs-row">
            <input type="number" placeholder="Min Price ₹" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="form-input filter-control-input" min="0" />
            <span className="price-separator">–</span>
            <input type="number" placeholder="Max Price ₹" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="form-input filter-control-input" min="0" />
          </div>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-bedrooms-select" className="filter-field-label"><BedDouble size={12} /><span>Bedrooms</span></label>
          <select id="filter-bedrooms-select" value={bedroomsFilter} onChange={(e) => setBedroomsFilter(e.target.value)} className="form-select filter-control-select">
            <option value="All">Any Bedrooms</option>
            <option value="1">1+ Bedrooms</option>
            <option value="2">2+ Bedrooms</option>
            <option value="3">3+ Bedrooms</option>
            <option value="4">4+ Bedrooms</option>
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-area-select" className="filter-field-label"><Maximize2 size={12} /><span>Property Area (Sq Ft)</span></label>
          <select id="filter-area-select" value={areaFilter} onChange={(e) => setAreaFilter(e.target.value)} className="form-select filter-control-select">
            <option value="All">Any Area Size</option>
            <option value="under-1200">Under 1,200 Sq Ft</option>
            <option value="1200-2200">1,200 – 2,200 Sq Ft</option>
            <option value="2200-3500">2,200 – 3,500 Sq Ft</option>
            <option value="3500-plus">3,500+ Sq Ft</option>
          </select>
        </div>
      </div>

      <div className="filter-results-info">
        <div className="results-count-wrap">
          <span className="results-count-badge">{totalResults}</span>
          <span className="results-count-text">
            Showing <strong>{Math.min(visibleCount, totalResults)}</strong> of <strong>{totalResults}</strong> matching {totalResults === 1 ? 'property' : 'properties'}
            <span className="results-currency-note"> • Priced in INR (₹)</span>
          </span>
        </div>
        {categoryFilter && categoryFilter !== 'All' && (
          <button type="button" className="badge badge-gold filter-active-chip" onClick={() => setCategoryFilter('All')}>
            Category: {categoryFilter} ×
          </button>
        )}
      </div>
    </form>
  );
};
