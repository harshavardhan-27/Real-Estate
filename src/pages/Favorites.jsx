import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, Compass } from 'lucide-react';
import { useProperties } from '../context/PropertyContext';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PropertyCard } from '../components/PropertyCard';

export const Favorites = () => {
  const { properties } = useProperties();
  const { favoriteIds, clearFavorites, favoritesCount } = useFavorites();
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const favoriteProperties = properties.filter(prop => favoriteIds.includes(prop.id));

  const handleClearAll = () => {
    if (favoriteIds.length === 0) return;
    if (window.confirm('Remove all properties from your Saved Favourites?')) {
      clearFavorites();
      showToast('All Saved Favourites removed.', 'info');
    }
  };

  return (
    <div className="page-wrapper favorites-page">
      <div className="page-header-banner">
        <div className="container">
          <span className="eyebrow eyebrow-light">
            {currentUser ? `${currentUser.name}'s Collection` : 'Personal Collection'}
          </span>
          <h1 className="banner-title">Saved Favourites</h1>
          <p className="banner-sub">
            Review and compare properties you saved in one place. Favourites remain tied to your account.
          </p>
        </div>
      </div>

      <div className="container" style={{ marginTop: '-2rem' }}>
        <div className="fav-action-bar">
          <div className="fav-count-indicator">
            <Heart size={20} fill="#D63447" color="#D63447" />
            <span>
              <strong>{favoritesCount}</strong> {favoritesCount === 1 ? 'Saved Property' : 'Saved Properties'}
            </span>
          </div>

          {favoritesCount > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleClearAll}
              title="Clear all saved favourites"
            >
              <Trash2 size={16} />
              <span>Clear Saved Favourites</span>
            </button>
          )}
        </div>

        {favoriteProperties.length > 0 ? (
          <div className="properties-grid" style={{ marginTop: '1.5rem' }}>
            {favoriteProperties.map(property => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="no-results-card" style={{ marginTop: '2rem' }}>
            <div className="empty-fav-icon-wrap">
              <Heart size={42} color="var(--primary)" />
            </div>
            <h3 className="font-serif">No Saved Favourites Yet</h3>
            <p>
              Explore our South Indian listings and tap the heart icon on any property to keep it in your Saved Favourites.
            </p>
            <Link to="/properties" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
              <Compass size={18} />
              <span>Explore Properties</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
