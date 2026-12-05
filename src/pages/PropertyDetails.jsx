import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Heart,
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Calendar,
  Car,
  Share2,
  CheckCircle2,
  Mail,
  Phone,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  ShieldCheck,
  Award,
  X,
  Expand,
  MessageCircle,
  ExternalLink,
  Layers,
  Building2,
  Clock,
  User,
  Send,
  AlertCircle,
  XCircle
} from 'lucide-react';
import { useProperties } from '../context/PropertyContext';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useToast } from '../context/ToastContext';
import { MortgageCalculator } from '../components/MortgageCalculator';
import { InquiryModal } from '../components/InquiryModal';
import { PropertyCard } from '../components/PropertyCard';
import { formatINR } from '../utils/currency';
import { FALLBACK_PROPERTY_IMAGE, toWebImageUrl, PRIMARY_CONTACT_PHONE, PRIMARY_CONTACT_EMAIL } from '../data/mockProperties';

export const PropertyDetails = () => {
  const { id } = useParams();
  const { getPropertyById, properties } = useProperties();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { settings } = useSiteSettings();
  const { showToast } = useToast();
  const { currentUser, token, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [fetchedProperty, setFetchedProperty] = useState(null);
  const contextProp = getPropertyById(id);
  const property = contextProp || fetchedProperty;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [galleryCategory, setGalleryCategory] = useState('All Views');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);

  // Client Property Request states (synced strictly per logged-in user + property)
  const [myPropertyRequest, setMyPropertyRequest] = useState(null);
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestSubmitting, setRequestSubmitting] = useState(false);
  const [requestMessage, setRequestMessage] = useState('I am interested in purchasing this property. Please contact me.');

  const fetchMyPropertyRequest = useCallback(async () => {
    if (!token || !isAuthenticated || !id) {
      setMyPropertyRequest(null);
      return;
    }
    setRequestLoading(true);
    try {
      const res = await fetch(`/api/property-requests/my?propertyId=${encodeURIComponent(id)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMyPropertyRequest(data?.latestRequest || null);
      }
    } catch {
      // ignore transient network errors
    } finally {
      setRequestLoading(false);
    }
  }, [token, isAuthenticated, id]);

  useEffect(() => {
    fetchMyPropertyRequest();
    if (!token || !isAuthenticated || !id) return undefined;

    const refreshIfVisible = () => {
      if (document.visibilityState === 'visible') {
        fetchMyPropertyRequest();
      }
    };
    const interval = setInterval(fetchMyPropertyRequest, 10000);
    window.addEventListener('focus', refreshIfVisible);
    document.addEventListener('visibilitychange', refreshIfVisible);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', refreshIfVisible);
      document.removeEventListener('visibilitychange', refreshIfVisible);
    };
  }, [fetchMyPropertyRequest, token, isAuthenticated, id]);

  const handlePropertyRequestSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated || !token) {
      showToast('Please sign in with your Client Account to submit a property request.', 'info');
      navigate(`/signin?redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }
    if (requestSubmitting) return;
    if (myPropertyRequest && (myPropertyRequest.status === 'Pending' || myPropertyRequest.status === 'Approved')) {
      return;
    }
    if (!requestMessage.trim()) {
      showToast('Please enter a message describing your interest.', 'error');
      return;
    }

    setRequestSubmitting(true);
    try {
      const res = await fetch('/api/property-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          propertyId: property.id,
          message: requestMessage.trim(),
          clientPhone: currentUser?.phone || ''
        })
      });
      const data = await res.json();
      if (res.ok && data.request) {
        setMyPropertyRequest(data.request);
        showToast('Property request submitted! Our advisory desk will review and schedule a visit.', 'success');
      } else {
        if (data?.request) setMyPropertyRequest(data.request);
        showToast(data?.error || 'Could not submit property request.', 'error');
      }
    } catch {
      showToast('Network error while submitting property request.', 'error');
    } finally {
      setRequestSubmitting(false);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActiveImageIndex(0);
    setGalleryCategory('All Views');
    setLightboxOpen(false);
    if (!contextProp && id) {
      fetch(`/api/properties/${id}`)
        .then(r => (r.ok ? r.json() : null))
        .then(d => { if (d && d.id) setFetchedProperty(d); })
        .catch(() => {});
    }
  }, [id, contextProp]);

  const inferCategory = (label = '', explicitCat = '') => {
    if (explicitCat) return explicitCat;
    const l = label.toLowerCase();
    if (l.includes('exterior') || l.includes('elevation') || l.includes('front') || l.includes('side view')) return 'Exterior';
    if (l.includes('living') || l.includes('lounge') || l.includes('reception') || l.includes('workspace') || l.includes('hallway')) return 'Living Room';
    if (l.includes('bedroom') || l.includes('suite')) return 'Bedrooms';
    if (l.includes('kitchen')) return 'Kitchen';
    if (l.includes('dining') || l.includes('restaurant')) return 'Dining';
    if (l.includes('balcony') || l.includes('terrace')) return 'Balcony';
    if (l.includes('bath') || l.includes('washroom')) return 'Bathrooms';
    return 'Other Views';
  };

  const gallery = ((property?.gallery && property.gallery.length > 0)
    ? property.gallery
    : (property?.images || []).map((url, idx) => ({
        label: idx === 0 ? 'Front Exterior View' : `Property View ${idx + 1}`,
        url
      }))
  ).map(item => ({
    ...item,
    category: inferCategory(item.label, item.category)
  }));

  const GALLERY_CATEGORIES = [
    'All Views', 'Exterior', 'Living Room', 'Bedrooms', 'Kitchen', 'Dining', 'Balcony', 'Bathrooms', 'Other Views'
  ];
  const visibleGallery = galleryCategory === 'All Views'
    ? gallery
    : gallery.filter(g => g.category === galleryCategory);
  const effectiveGallery = visibleGallery.length > 0 ? visibleGallery : gallery;

  const handleImgError = (e) => {
    e.currentTarget.style.display = 'none';
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') setActiveImageIndex(prev => (prev + 1) % effectiveGallery.length);
      if (e.key === 'ArrowLeft') setActiveImageIndex(prev => (prev - 1 + effectiveGallery.length) % effectiveGallery.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, effectiveGallery.length]);

  if (!property) {
    return (
      <div className="container page-wrapper" style={{ paddingTop: '5rem', textAlign: 'center' }}>
        <h2 className="font-serif">Property Not Found</h2>
        <p style={{ margin: '1rem 0 2rem 0', color: 'var(--text-muted)' }}>
          The requested listing may have been removed or is currently unavailable.
        </p>
        <Link to="/properties" className="btn btn-primary">
          <ArrowLeft size={16} />
          <span>Return to Properties</span>
        </Link>
      </div>
    );
  }

  const favorite = isFavorite(property.id);
  const isPlotOrLand = (property.propertyType || '').includes('Plot') || (property.propertyType || '').includes('Land');

  const handleFavoriteToggle = () => {
    toggleFavorite(property.id);
    showToast(favorite ? 'Removed from Saved Favourites.' : `Added "${property.title}" to Saved Favourites.`, favorite ? 'info' : 'success');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: property.title, text: property.description, url: window.location.href }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Property link copied to clipboard.', 'info');
    }
  };

  const formattedPrice = formatINR(property.price || 0);
  const activeSlide = effectiveGallery[activeImageIndex] || effectiveGallery[0];

  const handleNextImage = () => setActiveImageIndex(prev => (prev + 1) % effectiveGallery.length);
  const handlePrevImage = () => setActiveImageIndex(prev => (prev - 1 + effectiveGallery.length) % effectiveGallery.length);

  const contactPhone = settings.contact_phone || PRIMARY_CONTACT_PHONE;
  const contactEmail = settings.contact_email || PRIMARY_CONTACT_EMAIL;
  const rawDigits = contactPhone.replace(/[^0-9]/g, '');
  const waNumber = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
  const telHref = `tel:${rawDigits}`;
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(`Hello Arunodaya Luxury Real Estate, I am interested in "${property.title}" (${property.id}).`)}`;

  const hasExactCoords = Boolean(
    property.hasVerifiedCoordinates &&
    property.latitude !== null && property.longitude !== null
  );
  const lat = property.latitude;
  const lng = property.longitude;
  const osmEmbedUrl = hasExactCoords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.015}%2C${lat - 0.015}%2C${lng + 0.015}%2C${lat + 0.015}&layer=mapnik&marker=${lat}%2C${lng}`
    : null;
  const googleMapsUrl = hasExactCoords
    ? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
    : null;

  const fullDisplayAddress = property.address || [
    property.streetArea,
    property.locality,
    property.mandal,
    property.district ? `${property.district} District` : property.city,
    property.state,
    property.pinCode
  ].filter(Boolean).join(', ') || property.location;

  const similarProperties = properties
    .filter(p => p.id !== property.id && (p.city === property.city || p.propertyType === property.propertyType))
    .slice(0, 3);

  return (
    <div className="page-wrapper property-details-page">
      <div className="breadcrumb-bar">
        <div className="container breadcrumb-inner">
          <Link to="/" className="breadcrumb-link">Home</Link>
          <span className="breadcrumb-sep">/</span>
          <Link to="/properties" className="breadcrumb-link">Properties</Link>
          <span className="breadcrumb-sep">/</span>
          <span className="breadcrumb-current">{property.title}</span>
        </div>
      </div>

      <div className="container" style={{ marginTop: '1.5rem' }}>
        <div className="details-header-bar">
          <div className="details-title-wrap">
            <div className="details-badge-row" style={{ flexWrap: 'wrap' }}>
              <span className={`badge ${property.status === 'For Rent' ? 'badge-rent' : 'badge-sale'}`}>{property.status}</span>
              <span className="badge badge-gold">{property.propertyType}</span>
              <span className="badge" style={{ background: 'var(--surface-alt)', color: 'var(--primary)' }}>ID: {property.id}</span>
              <span className="demo-notice-bar">Sample Demo Listing</span>
            </div>
            <h1 className="details-main-title">{property.title}</h1>
            <div className="details-location">
              <MapPin size={17} color="var(--primary)" />
              <span>{fullDisplayAddress}</span>
            </div>
          </div>

          <div className="details-header-actions">
            <div className="details-price-tag font-serif">
              {formattedPrice}
              {property.status === 'For Rent' && <small>/ month</small>}
            </div>

            <div className="details-btn-group" style={{ flexWrap: 'wrap' }}>
              <button type="button" className={`btn btn-secondary fav-toggle-btn ${favorite ? 'is-fav' : ''}`} onClick={handleFavoriteToggle}>
                <Heart size={17} fill={favorite ? '#D63447' : 'none'} color={favorite ? '#D63447' : 'currentColor'} />
                <span>{favorite ? 'Saved to Favourites' : 'Save to Favourites'}</span>
              </button>
              <button type="button" className="btn btn-secondary btn-icon-only" onClick={handleShare} title="Share Link" aria-label="Share Link">
                <Share2 size={17} />
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setIsInquiryModalOpen(true)}>
                <Mail size={16} />
                <span>Contact Admin</span>
              </button>
            </div>
          </div>
        </div>

        {/* A & B. PROPERTY PHOTO GALLERY WITH CATEGORIES & FULLSCREEN */}
        <div className="details-gallery-wrap">
          {gallery.length > 0 ? (
            <>
              <div className="gallery-category-tabs" role="tablist" aria-label="Property gallery categories">
                {GALLERY_CATEGORIES.map(cat => {
                  const catCount = cat === 'All Views'
                    ? gallery.length
                    : gallery.filter(g => g.category === cat).length;
                  if (cat !== 'All Views' && catCount === 0) return null;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={galleryCategory === cat}
                      className={`gallery-cat-pill ${galleryCategory === cat ? 'active' : ''}`}
                      onClick={() => { setGalleryCategory(cat); setActiveImageIndex(0); }}
                    >
                      <span>{cat}</span>
                      <span className="gallery-cat-count">{catCount}</span>
                    </button>
                  );
                })}
              </div>

              <div className="gallery-main-view">
                <img
                  src={toWebImageUrl(activeSlide?.url)}
                  alt={`${property.title} - ${activeSlide?.label}`}
                  className="gallery-main-img"
                  decoding="async"
                  onClick={() => setLightboxOpen(true)}
                  onError={(e) => {
                    if (activeSlide?.url && !e.currentTarget.dataset.origTried) {
                      e.currentTarget.dataset.origTried = '1';
                      e.currentTarget.src = activeSlide.url;
                    } else {
                      handleImgError(e);
                    }
                  }}
                />
                <span className="gallery-view-label-badge">
                  {activeSlide?.label}{activeSlide?.isIllustrative ? ' (Illustrative Visualization)' : ''}
                </span>
                <button type="button" className="gallery-fullscreen-btn" onClick={() => setLightboxOpen(true)}>
                  <Expand size={14} /> <span>Full Screen</span>
                </button>
                {effectiveGallery.length > 1 && (
                  <>
                    <button type="button" className="gallery-nav-btn prev-btn" onClick={handlePrevImage} aria-label="Previous view">
                      <ChevronLeft size={22} />
                    </button>
                    <button type="button" className="gallery-nav-btn next-btn" onClick={handleNextImage} aria-label="Next view">
                      <ChevronRight size={22} />
                    </button>
                    <div className="gallery-counter">{activeImageIndex + 1} / {effectiveGallery.length}</div>
                  </>
                )}
              </div>

              {effectiveGallery.length > 1 && (
                <div className="gallery-thumbs-row">
                  {effectiveGallery.map((item, index) => (
                    <button
                      key={index}
                      type="button"
                      className={`gallery-thumb-btn ${activeImageIndex === index ? 'active' : ''}`}
                      onClick={() => setActiveImageIndex(index)}
                      title={`${item.category}: ${item.label}`}
                    >
                      <img src={toWebImageUrl(item.url)} alt={item.label} className="gallery-thumb-img" loading="lazy" decoding="async" onError={handleImgError} />
                      <span className="gallery-thumb-caption">{item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="gallery-main-view">
              <div className="no-photo-placeholder">
                <Building2 size={44} />
                <strong style={{ fontSize: '1.05rem', color: 'var(--primary)' }}>{property.title}</strong>
                <span>Original property photograph pending upload for {property.city}</span>
              </div>
            </div>
          )}
        </div>

        {/* C. SPECIFICATIONS BAR (Bedrooms & Bathrooms omitted when not applicable for Plots/Land) */}
        <div className="details-specs-bar">
          {!isPlotOrLand && property.bedrooms > 0 && (
            <div className="spec-card-stat">
              <BedDouble size={22} />
              <div className="spec-stat-content">
                <span className="spec-stat-label">Bedrooms</span>
                <span className="spec-stat-value">{property.bedrooms} BHK / Rooms</span>
              </div>
            </div>
          )}

          {!isPlotOrLand && property.bathrooms > 0 && (
            <div className="spec-card-stat">
              <Bath size={22} />
              <div className="spec-stat-content">
                <span className="spec-stat-label">Bathrooms</span>
                <span className="spec-stat-value">{property.bathrooms} Bathrooms</span>
              </div>
            </div>
          )}

          {!isPlotOrLand && (property.builtUpArea > 0 || property.areaSqFt > 0) && (
            <div className="spec-card-stat">
              <Maximize2 size={22} />
              <div className="spec-stat-content">
                <span className="spec-stat-label">Built-up Area</span>
                <span className="spec-stat-value">{(property.builtUpArea || property.areaSqFt).toLocaleString()} Sq Ft</span>
              </div>
            </div>
          )}

          <div className="spec-card-stat">
            <Layers size={22} />
            <div className="spec-stat-content">
              <span className="spec-stat-label">Plot / Site Area</span>
              <span className="spec-stat-value">{property.lotSize || `${property.areaSqFt?.toLocaleString() || '—'} Sq Ft`}</span>
            </div>
          </div>

          <div className="spec-card-stat">
            <Car size={22} />
            <div className="spec-stat-content">
              <span className="spec-stat-label">Furnishing / Parking</span>
              <span className="spec-stat-value">{property.furnishingStatus || 'Semi-Furnished'} • {property.garage || 0} Park</span>
            </div>
          </div>
        </div>

        {/* 1. TOP TWO-COLUMN SECTION: OVERVIEW + AMENITIES (LEFT) & FULL-HEIGHT ADVISORY (RIGHT) */}
        <div className="details-layout-grid">
          <div className="details-left-col">
            {/* Full Property Description */}
            <div className="details-card-section">
              <h3 className="section-heading font-serif">Property Overview & Specifications</h3>
              <p className="details-description-text">{property.description}</p>
              <div className="details-extra-specs">
                <div className="extra-spec-pill"><strong>Type:</strong> {property.propertyType}</div>
                <div className="extra-spec-pill"><strong>Status:</strong> {property.status}</div>
                <div className="extra-spec-pill"><strong>Furnishing:</strong> {property.furnishingStatus || 'Standard'}</div>
                <div className="extra-spec-pill"><strong>Price (INR):</strong> {formattedPrice}</div>
              </div>
            </div>

            {/* Amenities */}
            <div className="details-card-section">
              <h3 className="section-heading font-serif">Features & Amenities</h3>
              <div className="amenities-grid">
                {(property.amenities || []).map((amenity, index) => (
                  <div key={index} className="amenity-chip">
                    <CheckCircle2 size={17} color="var(--primary)" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: D. CONTACT OPTIONS */}
          <div className="details-right-col">
            <div className="agent-card-sticky">
              <span className="eyebrow">Direct Property Advisory</span>

              <div className="agent-profile-header">
                <div className="md-avatar-badge" style={{ width: 54, height: 54, fontSize: '1.1rem', flexShrink: 0 }}>HR</div>
                <div>
                  <h4 className="agent-profile-name font-serif">Harshavardhan Reddy</h4>
                  <p className="agent-profile-agency">Managing Director • Arunodaya Luxury Real Estate</p>
                  <div className="agent-verified-badge">
                    <ShieldCheck size={14} color="var(--primary)" />
                    <span>Primary Advisory Desk</span>
                  </div>
                </div>
              </div>

              <div className="agent-contact-lines">
                <a href={telHref} className="agent-contact-row">
                  <Phone size={16} /> <span>{contactPhone}</span>
                </a>
                <a href={`mailto:${contactEmail}`} className="agent-contact-row">
                  <Mail size={16} /> <span>{contactEmail}</span>
                </a>
              </div>

              <div className="agent-actions-stack">
                <button type="button" className="btn btn-primary" style={{ width: '100%' }} onClick={() => setIsInquiryModalOpen(true)}>
                  <Calendar size={17} /> <span>Contact Admin</span>
                </button>
                <a href={telHref} className="btn btn-secondary" style={{ width: '100%' }}>
                  <Phone size={16} /> <span>Call Now ({contactPhone})</span>
                </a>
                <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn btn-gold" style={{ width: '100%' }}>
                  <MessageCircle size={16} /> <span>WhatsApp Enquiry</span>
                </a>
                <button type="button" className={`btn btn-secondary ${favorite ? 'is-fav' : ''}`} style={{ width: '100%' }} onClick={handleFavoriteToggle}>
                  <Heart size={17} fill={favorite ? '#D63447' : 'none'} color={favorite ? '#D63447' : 'currentColor'} />
                  <span>{favorite ? 'Saved to Favourites' : 'Save to Favourites'}</span>
                </button>
              </div>

              <div className="agent-trust-notice">
                <Award size={15} color="var(--gold)" />
                <span>Sample listing inquiry goes directly to Arunodaya Buyer Inquiries console.</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. FULL-WIDTH PROPERTY LOCATION & ADDRESS + INTERACTIVE MAP SECTION */}
        <div className="details-card-section" id="property-location-section">
          <h3 className="section-heading font-serif" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MapPin size={20} color="var(--primary)" />
            <span>Property Location & Address</span>
          </h3>

          <p style={{ fontSize: '0.96rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.35rem' }}>
            {fullDisplayAddress}
          </p>

          <div className="address-grid-rows">
            <div className="address-info-cell"><span>Village / Locality</span><strong>{property.locality || '—'}</strong></div>
            <div className="address-info-cell"><span>Mandal / Municipality</span><strong>{property.mandal || '—'}</strong></div>
            <div className="address-info-cell"><span>City / Town</span><strong>{property.city || '—'}</strong></div>
            <div className="address-info-cell"><span>District</span><strong>{property.district || '—'}</strong></div>
            <div className="address-info-cell"><span>State</span><strong>{property.state || '—'}</strong></div>
            <div className="address-info-cell"><span>PIN Code</span><strong>{property.pinCode || 'Not Provided (Sample)'}</strong></div>
          </div>

          {property.nearbyLandmarks && (
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              <strong>Regional Vicinity:</strong> {property.nearbyLandmarks}
            </p>
          )}

          {hasExactCoords ? (
            <div className="map-frame-box">
              <iframe
                title={`Map for ${property.title}`}
                src={osmEmbedUrl}
                className="map-iframe"
                loading="lazy"
              />
              <div style={{ padding: '0.85rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', background: 'var(--surface)' }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Verified Coordinates: {lat}, {lng}
                </span>
                <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                  <ExternalLink size={14} /> <span>View on Google Maps</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="approx-map-card">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.35rem' }}>
                  <MapPin size={16} /> <span>Approximate Sample Location ({property.locality || property.city}, {property.mandal || property.district})</span>
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', margin: 0, maxWidth: 760 }}>
                  This is a sample demo listing. Exact street-level PIN codes and GPS coordinates are only plotted on the map when supplied and verified in the Admin Console.
                </p>
              </div>
              <span className="demo-notice-bar">Approximate Locality Only</span>
            </div>
          )}
        </div>

        {/* 3. FULL-WIDTH HOME LOAN & EMI ESTIMATOR */}
        {!isPlotOrLand && property.status === 'For Sale' && (
          <MortgageCalculator propertyPrice={property.price} />
        )}

        {/* 4. FULL-WIDTH REQUEST THIS PROPERTY SECTION */}
        <div className="details-card-section property-request-section" id="request-this-property">
          <div className="property-request-header">
            <div>
              <h3 className="section-heading font-serif" style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.4rem' }}>
                <Send size={20} color="var(--primary)" />
                <span>Request This Property</span>
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: 0 }}>
                Submit an official purchase or private site-visit request directly through your verified Client Account.
              </p>
            </div>
            {myPropertyRequest && (
              <span className={`badge ${
                myPropertyRequest.status === 'Approved'
                  ? 'badge-sale'
                  : myPropertyRequest.status === 'Rejected'
                    ? 'badge-danger'
                    : 'badge-gold'
              }`}>
                Status: {myPropertyRequest.status}
              </span>
            )}
          </div>

          {!isAuthenticated ? (
            <div className="request-auth-prompt">
              <div className="request-autopop-grid">
                <div className="address-info-cell">
                  <span>Property Name</span>
                  <strong>{property.title}</strong>
                </div>
                <div className="address-info-cell">
                  <span>Property ID</span>
                  <strong>{property.id}</strong>
                </div>
              </div>
              <div className="request-login-notice">
                <AlertCircle size={18} color="var(--primary)" />
                <div>
                  <strong>Client Account Required</strong>
                  <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                    Please sign in with your registered Client Account to submit a property request and view your personalized visiting schedule.
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => navigate(`/signin?redirect=${encodeURIComponent(location.pathname)}`)}
                >
                  <User size={16} />
                  <span>Sign In to Request Property</span>
                </button>
                <Link
                  to={`/register?redirect=${encodeURIComponent(location.pathname)}`}
                  className="btn btn-secondary"
                >
                  <span>Register Client Account</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="request-client-body">
              {/* Approved State Banner & Visiting Schedule */}
              {myPropertyRequest?.status === 'Approved' && (
                <div className="request-status-card request-approved-card">
                  <div className="request-status-title-row">
                    <CheckCircle2 size={22} color="var(--primary)" />
                    <h4 className="font-serif" style={{ margin: 0, color: 'var(--primary)' }}>
                      Your Property Request Has Been Approved!
                    </h4>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', margin: '0.5rem 0 1rem 0' }}>
                    Our advisory team has approved your request for <strong>{property.title}</strong> ({property.id}). Below is your confirmed visiting schedule:
                  </p>

                  <div className="visit-schedule-box">
                    <div className="visit-schedule-item">
                      <span className="visit-schedule-label">
                        <Calendar size={15} color="var(--primary)" />
                        <span>Property Visit Date</span>
                      </span>
                      <strong className="visit-schedule-value">{myPropertyRequest.visit_date}</strong>
                    </div>
                    <div className="visit-schedule-item">
                      <span className="visit-schedule-label">
                        <Clock size={15} color="var(--primary)" />
                        <span>Available Visiting Time Slots</span>
                      </span>
                      <div className="visit-slots-list">
                        {(myPropertyRequest.visit_time_slots || []).length > 0
                          ? myPropertyRequest.visit_time_slots.map((slot, idx) => (
                              <span key={idx} className="visit-slot-chip">{slot}</span>
                            ))
                          : <span className="visit-slot-chip">{myPropertyRequest.visit_time_slots_text}</span>}
                      </div>
                    </div>
                  </div>

                  {myPropertyRequest.admin_note && (
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '0.85rem', marginBottom: 0 }}>
                      <strong>Advisory Note:</strong> {myPropertyRequest.admin_note}
                    </p>
                  )}

                  <div className="request-autopop-grid" style={{ marginTop: '1rem' }}>
                    <div className="address-info-cell">
                      <span>Client Name</span>
                      <strong>{myPropertyRequest.client_name}</strong>
                    </div>
                    <div className="address-info-cell">
                      <span>Registered Contact</span>
                      <strong>
                        {myPropertyRequest.client_email}
                        {myPropertyRequest.client_phone ? ` • ${myPropertyRequest.client_phone}` : ''}
                      </strong>
                    </div>
                    <div className="address-info-cell">
                      <span>Submitted Message</span>
                      <strong>{myPropertyRequest.message}</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* Pending State Card */}
              {myPropertyRequest?.status === 'Pending' && (
                <div className="request-status-card request-pending-card">
                  <div className="request-status-title-row">
                    <Clock size={20} color="#9C7A1F" />
                    <h4 className="font-serif" style={{ margin: 0 }}>
                      Property Request Pending Admin Review
                    </h4>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0.45rem 0 0.85rem 0' }}>
                    Your request has been saved and sent to the Admin Dashboard. Once reviewed, your approval status and visiting schedule will appear here automatically.
                  </p>
                  <div className="request-autopop-grid">
                    <div className="address-info-cell">
                      <span>Property</span>
                      <strong>{myPropertyRequest.property_title} ({myPropertyRequest.property_id})</strong>
                    </div>
                    <div className="address-info-cell">
                      <span>Requested By</span>
                      <strong>
                        {myPropertyRequest.client_name} ({myPropertyRequest.client_email}
                        {myPropertyRequest.client_phone ? `, ${myPropertyRequest.client_phone}` : ''})
                      </strong>
                    </div>
                    <div className="address-info-cell">
                      <span>Your Message</span>
                      <strong>{myPropertyRequest.message}</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* Rejected State Banner (allows client to submit a new request below, never shows visit schedule) */}
              {myPropertyRequest?.status === 'Rejected' && (
                <div className="request-status-card request-rejected-card" style={{ marginBottom: '1.25rem' }}>
                  <div className="request-status-title-row">
                    <XCircle size={20} color="var(--danger)" />
                    <h4 className="font-serif" style={{ margin: 0, color: 'var(--danger)' }}>
                      Previous Property Request Rejected
                    </h4>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', margin: '0.4rem 0 0 0' }}>
                    Your prior request for this property was declined by the advisory team.
                    {myPropertyRequest.admin_note ? ` Note: ${myPropertyRequest.admin_note}` : ' You may submit a new updated request below if you wish.'}
                  </p>
                </div>
              )}

              {/* Request Submission Form (shown when no request yet, or when previous request was Rejected) */}
              {(!myPropertyRequest || myPropertyRequest.status === 'Rejected') && (
                <form onSubmit={handlePropertyRequestSubmit} className="property-request-form">
                  <div className="request-autopop-grid">
                    <div className="address-info-cell">
                      <span>Property Name</span>
                      <strong>{property.title}</strong>
                    </div>
                    <div className="address-info-cell">
                      <span>Property ID</span>
                      <strong>{property.id}</strong>
                    </div>
                    <div className="address-info-cell">
                      <span>Client Name</span>
                      <strong>{currentUser?.name}</strong>
                    </div>
                    <div className="address-info-cell">
                      <span>Registered Contact Details</span>
                      <strong>
                        {currentUser?.email}
                        {currentUser?.phone ? ` • ${currentUser.phone}` : ''}
                      </strong>
                    </div>
                  </div>

                  <div className="form-group" style={{ marginTop: '1rem', marginBottom: '1rem' }}>
                    <label className="form-label" htmlFor="property-request-message">Message to Advisory Team</label>
                    <textarea
                      id="property-request-message"
                      rows={3}
                      className="form-input"
                      value={requestMessage}
                      onChange={(e) => setRequestMessage(e.target.value)}
                      placeholder="I am interested in purchasing this property. Please contact me."
                      required
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {requestLoading ? 'Checking request status...' : 'Submitting links this request to your Client Account and Property ID.'}
                    </span>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={requestSubmitting || requestLoading}
                    >
                      <Send size={16} />
                      <span>{requestSubmitting ? 'Submitting Request...' : 'Submit Property Request'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Similar Properties */}
        {similarProperties.length > 0 && (
          <div className="similar-properties-section">
            <div className="section-title-wrap" style={{ textAlign: 'left', marginBottom: '1.8rem' }}>
              <span className="eyebrow">Nearby & Comparable</span>
              <h2 className="font-serif">More Properties You May Consider</h2>
            </div>
            <div className="properties-grid">
              {similarProperties.map(simProp => (
                <PropertyCard key={simProp.id} property={simProp} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* FULLSCREEN IMAGE VIEWING MODAL */}
      {lightboxOpen && (
        <div className="lightbox-overlay" onClick={() => setLightboxOpen(false)}>
          <div className="lightbox-top-bar" onClick={e => e.stopPropagation()}>
            <div>
              <strong>{property.title}</strong> — <span style={{ color: 'var(--gold)' }}>{activeSlide?.label}</span> ({activeImageIndex + 1} / {effectiveGallery.length})
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setLightboxOpen(false)}>
              <X size={16} /> Close
            </button>
          </div>
          <div className="lightbox-stage" onClick={e => e.stopPropagation()}>
            {effectiveGallery.length > 1 && (
              <button type="button" className="gallery-nav-btn prev-btn" onClick={handlePrevImage} aria-label="Previous"><ChevronLeft size={24} /></button>
            )}
            <img src={activeSlide?.url} alt={activeSlide?.label} className="lightbox-img" onError={handleImgError} />
            {effectiveGallery.length > 1 && (
              <button type="button" className="gallery-nav-btn next-btn" onClick={handleNextImage} aria-label="Next"><ChevronRight size={24} /></button>
            )}
          </div>
        </div>
      )}

      <InquiryModal
        isOpen={isInquiryModalOpen}
        onClose={() => setIsInquiryModalOpen(false)}
        property={property}
      />
    </div>
  );
};
