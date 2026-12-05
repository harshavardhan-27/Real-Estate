import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProperties } from '../context/PropertyContext';
import { PropertyCard } from '../components/PropertyCard';
import { FilterBar } from '../components/FilterBar';
import { AlertCircle } from 'lucide-react';
import { matchesCategoryFilter } from '../data/mockProperties';

const PAGE_SIZE = 12;

export const Properties = () => {
  const { properties } = useProperties();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'All');
  const [typeFilter, setTypeFilter] = useState(searchParams.get('propertyType') || 'All');
  const [cityFilter, setCityFilter] = useState(searchParams.get('city') || searchParams.get('location') || 'All');
  const [localityFilter, setLocalityFilter] = useState(searchParams.get('locality') || 'All');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || 'All');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [bedroomsFilter, setBedroomsFilter] = useState(searchParams.get('bedrooms') || 'All');
  const [areaFilter, setAreaFilter] = useState(searchParams.get('area') || 'All');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'featured');
  const [viewMode, setViewMode] = useState('grid');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    const cityParam = searchParams.get('city') || searchParams.get('location');
    const locParam = searchParams.get('locality');
    const statusParam = searchParams.get('status');
    const typeParam = searchParams.get('propertyType');
    const catParam = searchParams.get('category');
    const qParam = searchParams.get('q');
    const priceParam = searchParams.get('priceRange');

    setCityFilter(cityParam || 'All');
    setLocalityFilter(locParam || 'All');
    setStatusFilter(statusParam || 'All');
    setTypeFilter(typeParam || 'All');
    setCategoryFilter(catParam || 'All');
    setSearchQuery(qParam || '');
    setBedroomsFilter(searchParams.get('bedrooms') || 'All');
    setAreaFilter(searchParams.get('area') || 'All');

    if (priceParam) {
      if (priceParam === 'under-5l') { setMinPrice(''); setMaxPrice('500000'); }
      else if (priceParam === '5l-10l') { setMinPrice('500000'); setMaxPrice('1000000'); }
      else if (priceParam === '10l-20l') { setMinPrice('1000000'); setMaxPrice('2000000'); }
      else if (priceParam === '20l-50l') { setMinPrice('2000000'); setMaxPrice('5000000'); }
      else if (priceParam === '50l-1cr') { setMinPrice('5000000'); setMaxPrice('10000000'); }
      else if (priceParam === '1cr-plus') { setMinPrice('10000000'); setMaxPrice(''); }
      else { setMinPrice(''); setMaxPrice(''); }
    } else {
      setMinPrice(searchParams.get('minPrice') || '');
      setMaxPrice(searchParams.get('maxPrice') || '');
    }
    setVisibleCount(PAGE_SIZE);
  }, [searchParams]);

  // Reset pagination whenever user updates interactive filters
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchQuery, statusFilter, typeFilter, cityFilter, localityFilter, categoryFilter, minPrice, maxPrice, bedroomsFilter, areaFilter, sortBy]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setTypeFilter('All');
    setCityFilter('All');
    setLocalityFilter('All');
    setCategoryFilter('All');
    setMinPrice('');
    setMaxPrice('');
    setBedroomsFilter('All');
    setAreaFilter('All');
    setSortBy('featured');
    setVisibleCount(PAGE_SIZE);
    setSearchParams({});
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setVisibleCount(PAGE_SIZE);
  };

  const filteredProperties = useMemo(() => {
    return properties
      .filter(property => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const fields = [property.title, property.description, property.location, property.address, property.locality, property.mandal, property.district, property.city, property.state, property.propertyType];
          if (!fields.some(f => (f || '').toLowerCase().includes(q))) return false;
        }
        if (statusFilter !== 'All' && property.status !== statusFilter) return false;
        if (typeFilter !== 'All' && (property.propertyType || '').toLowerCase() !== typeFilter.toLowerCase()) return false;
        if (categoryFilter !== 'All' && !matchesCategoryFilter(property, categoryFilter)) return false;

        if (cityFilter !== 'All') {
          const cf = cityFilter.toLowerCase();
          const isSrikakulamMatch = (cf === 'srikakulam' || cf === 'korasavada') &&
            ((property.district || '').toLowerCase() === 'srikakulam' || (property.city || '').toLowerCase() === 'korasavada');
          const isMahbubMatch = (cf === 'mahbubnagar' || cf === 'mahabubnagar') &&
            ((property.city || '').toLowerCase().includes('mahbub') || (property.city || '').toLowerCase().includes('mahabub'));
          const matchCity = isSrikakulamMatch || isMahbubMatch ||
            (property.city || '').toLowerCase() === cf ||
            (property.locality || '').toLowerCase() === cf ||
            (property.location || '').toLowerCase().includes(cf);
          if (!matchCity) return false;
        }

        if (localityFilter !== 'All') {
          const lf = localityFilter.toLowerCase();
          if ((property.locality || '').toLowerCase() !== lf && !(property.location || '').toLowerCase().includes(lf)) {
            return false;
          }
        }

        if (minPrice && !isNaN(Number(minPrice)) && property.price < Number(minPrice)) return false;
        if (maxPrice && !isNaN(Number(maxPrice)) && property.price > Number(maxPrice)) return false;

        if (bedroomsFilter !== 'All') {
          const minBeds = Number(bedroomsFilter);
          if ((Number(property.bedrooms) || 0) < minBeds) return false;
        }

        if (areaFilter !== 'All') {
          const areaVal = Number(property.areaSqFt || property.builtUpArea || 0);
          if (areaFilter === 'under-1200' && areaVal >= 1200) return false;
          if (areaFilter === '1200-2200' && (areaVal < 1200 || areaVal > 2200)) return false;
          if (areaFilter === '2200-3500' && (areaVal < 2200 || areaVal > 3500)) return false;
          if (areaFilter === '3500-plus' && areaVal < 3500) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'newest') return new Date(b.dateAdded || 0) - new Date(a.dateAdded || 0);
        if (sortBy === 'area-desc') return (b.areaSqFt || 0) - (a.areaSqFt || 0);
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
  }, [properties, searchQuery, statusFilter, typeFilter, categoryFilter, cityFilter, localityFilter, minPrice, maxPrice, bedroomsFilter, areaFilter, sortBy]);

  const displayedProperties = filteredProperties.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProperties.length;

  const pageTitle = cityFilter !== 'All'
    ? `${cityFilter === 'Korasavada' ? 'Korasavada / Srikakulam' : cityFilter} Properties`
    : statusFilter === 'For Sale'
    ? 'Buy Property Across South India'
    : statusFilter === 'For Rent'
    ? 'Rent Property Across South India'
    : `All ${properties.length} South Indian Properties`;

  return (
    <div className="page-wrapper properties-page">
      <div className="page-header-banner">
        <div className="container">
          <span className="eyebrow eyebrow-light">21 South Indian Destinations • Indicative INR (₹) Showcase</span>
          <h1 className="banner-title">{pageTitle}</h1>
          <p className="banner-sub">
            Browse residential apartments, houses, luxury villas, plots, agricultural land, and commercial opportunities.
          </p>
        </div>
      </div>

      <div className="container properties-filter-shell">
        <FilterBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          typeFilter={typeFilter}
          setTypeFilter={setTypeFilter}
          cityFilter={cityFilter}
          setCityFilter={setCityFilter}
          minPrice={minPrice}
          setMinPrice={setMinPrice}
          maxPrice={maxPrice}
          setMaxPrice={setMaxPrice}
          bedroomsFilter={bedroomsFilter}
          setBedroomsFilter={setBedroomsFilter}
          areaFilter={areaFilter}
          setAreaFilter={setAreaFilter}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          sortBy={sortBy}
          setSortBy={setSortBy}
          viewMode={viewMode}
          setViewMode={setViewMode}
          totalResults={filteredProperties.length}
          visibleCount={displayedProperties.length}
          onSearchSubmit={handleSearchSubmit}
          onReset={handleResetFilters}
        />

        {displayedProperties.length > 0 ? (
          <>
            <div className={viewMode === 'list' ? 'properties-list-view' : 'properties-grid'}>
              {displayedProperties.map(property => (
                <PropertyCard key={property.id} property={property} viewMode={viewMode} />
              ))}
            </div>

            {hasMore && (
              <div style={{ marginTop: '2.5rem', textAlign: 'center', display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => setVisibleCount(prev => Math.min(prev + PAGE_SIZE, filteredProperties.length))}
                >
                  Load More Properties ({filteredProperties.length - visibleCount} remaining)
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  onClick={() => setVisibleCount(filteredProperties.length)}
                >
                  Show All {filteredProperties.length} Properties
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="no-results-card">
            <AlertCircle size={48} color="var(--primary)" style={{ margin: '0 auto 1.2rem auto' }} />
            <h3 className="font-serif">No Matching Properties Found</h3>
            <p>Try adjusting your city, property type, bedroom, area, or price filters.</p>
            <button onClick={handleResetFilters} className="btn btn-primary" style={{ marginTop: '1.2rem' }}>
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
