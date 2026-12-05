import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, BedDouble, Bath, Maximize2, ArrowRight, Building2 } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/currency';
import { toWebImageUrl } from '../data/mockProperties';

export const PropertyCard = ({ property, viewMode = 'grid' }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useToast();

  const [imgError, setImgError] = useState(false);

  if (!property) return null;

  const favorite = isFavorite(property.id);

  const handleFavoriteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(property.id);
    if (!favorite) {
      showToast(`Added "${property.title}" to Saved Favourites.`, 'success');
    } else {
      showToast(`Removed from Saved Favourites.`, 'info');
    }
  };

  const formattedPrice = formatINR(property.price || 0);
  const rawImage = property.images && property.images.length > 0 ? property.images[0] : null;
  const mainImage = rawImage && !imgError ? toWebImageUrl(rawImage) : null;

  const handleImgError = (e) => {
    if (rawImage && !e.currentTarget.dataset.origTried && e.currentTarget.src !== rawImage) {
      e.currentTarget.dataset.origTried = '1';
      e.currentTarget.src = rawImage;
      return;
    }
    setImgError(true);
  };

  const isPlotOrLand = (property.propertyType || '').includes('Plot') || (property.propertyType || '').includes('Land');
  const displayLocality = property.locality
    ? `${property.locality}, ${property.city || property.district}, ${property.state}`
    : (property.location || property.address);

  const areaDisplay = property.builtUpArea > 0
    ? `${Number(property.builtUpArea).toLocaleString()} sqft`
    : (property.lotSize || `${property.areaSqFt?.toLocaleString() || '—'} sqft`);

  if (viewMode === 'list') {
    return (
      <article className="property-card property-card-list">
        <div className="property-card-list-img-wrap">
          {mainImage ? (
            <img src={mainImage} alt={property.title} className="property-card-img" loading="lazy" decoding="async" onError={handleImgError} />
          ) : (
            <div className="no-photo-placeholder" aria-label="Property photograph pending upload">
              <Building2 size={28} />
              <span>Photo Pending Upload</span>
            </div>
          )}
          <div className="property-card-badges">
            <span className={`badge ${property.status === 'For Rent' ? 'badge-rent' : 'badge-sale'}`}>
              {property.status}
            </span>
            <span className="badge badge-gold">{property.propertyType}</span>
          </div>
          <button
            type="button"
            className={`property-fav-btn ${favorite ? 'active' : ''}`}
            onClick={handleFavoriteClick}
            aria-label={favorite ? 'Remove from Saved Favourites' : 'Save to Favourites'}
          >
            <Heart size={17} fill={favorite ? '#D63447' : 'none'} />
          </button>
        </div>

        <div className="property-card-list-body">
          <div className="property-card-price">
            {formattedPrice}
            {property.status === 'For Rent' && <small>/ month</small>}
          </div>
          <h3 className="property-card-title">
            <Link to={`/properties/${property.id}`}>{property.title}</Link>
          </h3>
          <div className="property-card-location">
            <MapPin size={14} />
            <span>{displayLocality}</span>
          </div>
          <p className="property-card-list-desc">{property.description}</p>

          <div className="property-card-list-bottom">
            <div className="property-card-specs" style={{ border: 'none', padding: 0, margin: 0, gap: '1.25rem' }}>
              {!isPlotOrLand && property.bedrooms > 0 && (
                <div className="spec-item"><BedDouble size={16} /><span><strong>{property.bedrooms}</strong> Beds</span></div>
              )}
              {!isPlotOrLand && property.bathrooms > 0 && (
                <div className="spec-item"><Bath size={16} /><span><strong>{property.bathrooms}</strong> Baths</span></div>
              )}
              <div className="spec-item"><Maximize2 size={16} /><span><strong>{areaDisplay}</strong></span></div>
            </div>

            <div style={{ display: 'flex', gap: '0.55rem' }}>
              <button
                type="button"
                className={`btn btn-secondary btn-sm btn-card-fav ${favorite ? 'is-fav' : ''}`}
                onClick={handleFavoriteClick}
              >
                <Heart size={14} fill={favorite ? '#D63447' : 'none'} />
                <span>{favorite ? 'Saved' : 'Favourite'}</span>
              </button>
              <Link to={`/properties/${property.id}`} className="btn btn-primary btn-sm">
                <span>Explore Property</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="property-card">
      <div className="property-card-img-wrap">
        <Link to={`/properties/${property.id}`} tabIndex={-1}>
          {mainImage ? (
            <img src={mainImage} alt={property.title} className="property-card-img" loading="lazy" decoding="async" onError={handleImgError} />
          ) : (
            <div className="no-photo-placeholder" aria-label="Property photograph pending upload">
              <Building2 size={28} />
              <span>Photo Pending Upload</span>
            </div>
          )}
        </Link>

        <div className="property-card-badges">
          <span className={`badge ${property.status === 'For Rent' ? 'badge-rent' : 'badge-sale'}`}>
            {property.status}
          </span>
          <span className="badge badge-gold">{property.propertyType}</span>
        </div>

        <button
          type="button"
          className={`property-fav-btn ${favorite ? 'active' : ''}`}
          onClick={handleFavoriteClick}
          aria-label={favorite ? 'Remove from Saved Favourites' : 'Save to Favourites'}
          title={favorite ? 'Saved in Favourites' : 'Save to Favourites'}
        >
          <Heart size={17} fill={favorite ? '#D63447' : 'none'} />
        </button>
      </div>

      <div className="property-card-body">
        <div className="property-card-price">
          {formattedPrice}
          {property.status === 'For Rent' && <small>/ month</small>}
        </div>

        <h3 className="property-card-title">
          <Link to={`/properties/${property.id}`}>{property.title}</Link>
        </h3>

        <div className="property-card-location" title={displayLocality}>
          <MapPin size={14} />
          <span>{displayLocality}</span>
        </div>

        <div className="property-card-specs">
          {!isPlotOrLand && property.bedrooms > 0 ? (
            <div className="spec-item" title="Bedrooms">
              <BedDouble size={15} />
              <span><strong>{property.bedrooms}</strong> Beds</span>
            </div>
          ) : (
            <div className="spec-item" title="Site Area">
              <Maximize2 size={15} />
              <span><strong>{property.lotSize || 'Open Land'}</strong></span>
            </div>
          )}

          {!isPlotOrLand && property.bathrooms > 0 ? (
            <div className="spec-item" title="Bathrooms">
              <Bath size={15} />
              <span><strong>{property.bathrooms}</strong> Baths</span>
            </div>
          ) : (
            <div className="spec-item" title="Category">
              <span>{property.furnishingStatus || 'Plot'}</span>
            </div>
          )}

          <div className="spec-item" title="Area">
            <Maximize2 size={15} />
            <span><strong>{areaDisplay}</strong></span>
          </div>
        </div>

        <div className="property-card-actions">
          <Link to={`/properties/${property.id}`} className="btn btn-primary btn-sm btn-view-details">
            <span>Explore Property</span>
            <ArrowRight size={14} />
          </Link>
          <button
            type="button"
            className={`btn btn-secondary btn-sm btn-card-fav ${favorite ? 'is-fav' : ''}`}
            onClick={handleFavoriteClick}
            title={favorite ? 'Saved in Favourites' : 'Save to Favourites'}
          >
            <Heart size={14} fill={favorite ? '#D63447' : 'none'} />
            <span>{favorite ? 'Saved' : 'Favourite'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
