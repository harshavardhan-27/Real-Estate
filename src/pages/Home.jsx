import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  ShieldCheck,
  Award,
  Key,
  ArrowRight,
  Star,
  Quote,
  Compass,
  Send,
  MapPin,
  Phone,
  Mail,
  CheckCircle2,
  Briefcase
} from 'lucide-react';
import { useProperties } from '../context/PropertyContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useToast } from '../context/ToastContext';
import { PropertyCard } from '../components/PropertyCard';
import { SearchBar } from '../components/SearchBar';
import { CategoryIcon } from '../components/CategoryIcon';
import {
  HEAD_OFFICE_ADDRESS,
  PRIMARY_CONTACT_PHONE,
  PRIMARY_CONTACT_EMAIL,
  HERO_SHOWCASE_IMAGE,
  FALLBACK_PROPERTY_IMAGE,
  toWebImageUrl,
  SOUTH_INDIAN_LOCATIONS,
  SERVICE_CATEGORIES,
  TESTIMONIALS
} from '../data/mockProperties';

export const Home = () => {
  const { properties } = useProperties();
  const { settings } = useSiteSettings();
  const { showToast } = useToast();

  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({ reviewerName: '', reviewerRole: '', rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadReviews = () => {
    fetch('/api/reviews')
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data) && data.length > 0) setReviews(data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const highlightedLimit = Math.max(12, Number(settings.featured_limit) || 12);
  const featuredList = properties.filter(p => p.featured);
  const combinedHighlights = [
    ...featuredList,
    ...properties.filter(p => !p.featured)
  ].slice(0, highlightedLimit);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.reviewerName.trim() || !reviewForm.comment.trim()) {
      showToast('Please enter your name and review.', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewForm)
      });
      if (!res.ok) throw new Error('Failed to post review.');
      showToast('Thank you! Your feedback has been submitted.', 'success');
      setReviewForm({ reviewerName: '', reviewerRole: '', rating: 5, comment: '' });
      loadReviews();
    } catch (err) {
      showToast(err.message || 'Unable to submit review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const displayReviews = reviews.length > 0 ? reviews : TESTIMONIALS.map(t => ({
    id: t.id,
    reviewer_name: t.name,
    reviewer_role: t.role,
    rating: t.rating,
    comment: t.comment
  }));

  const mdName = settings.admin_display_name || 'Harshavardhan Reddy';
  const siteName = settings.site_name || 'Arunodaya Luxury Real Estate';
  const officeAddress = settings.office_address || HEAD_OFFICE_ADDRESS;
  const contactPhone = settings.contact_phone || PRIMARY_CONTACT_PHONE;
  const contactEmail = settings.contact_email || PRIMARY_CONTACT_EMAIL;

  const getCategoryLink = (cat) => {
    if (cat.isConsultation) return '/contact?topic=Property+Consultation';
    const params = new URLSearchParams(cat.filterParams || {});
    return `/properties?${params.toString()}`;
  };

  return (
    <div className="home-page">
      {/* 1. NATURAL ARCHITECTURAL HERO */}
      <section className="hero-section">
        <div className="container hero-content">
          <div className="hero-editorial-grid">
            <div className="hero-text-wrap">
              <span className="eyebrow">{siteName}</span>
              <h1 className="hero-title">
                {settings.tagline || 'South Indian Residential, Commercial, Plot & Rental Properties'}
              </h1>
              <p className="hero-subtitle">
                Explore {properties.length} residential houses, apartments, luxury villas, residential plots, agricultural land,
                and commercial listings across 21 South Indian destinations priced in Indian Rupees (₹).
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                <Link to="/properties" className="btn btn-primary btn-lg">
                  <span>Browse All {properties.length} Properties</span>
                  <ArrowRight size={17} />
                </Link>
                <Link to="/portfolio" className="btn btn-secondary btn-lg">
                  <span>View Full Portfolio</span>
                </Link>
                <span className="demo-notice-bar">Indicative Demo Prices (₹ INR)</span>
              </div>
            </div>

            <div className="hero-image-frame">
              <img
                src={toWebImageUrl(HERO_SHOWCASE_IMAGE)}
                alt="South Indian Luxury Residence"
                className="hero-showcase-img"
                fetchPriority="high"
                decoding="async"
                onError={(e) => {
                  if (!e.currentTarget.dataset.origTried) {
                    e.currentTarget.dataset.origTried = '1';
                    e.currentTarget.src = HERO_SHOWCASE_IMAGE;
                  }
                }}
              />
            </div>
          </div>

          <SearchBar />

          <div className="hero-stats-bar">
            <div className="hero-stat-item">
              <span className="stat-number">{properties.length}</span>
              <span className="stat-label">Verified Demo Listings</span>
            </div>
            <div className="stat-divider"></div>
            <div className="hero-stat-item">
              <span className="stat-number">21</span>
              <span className="stat-label">Destinations</span>
            </div>
            <div className="stat-divider"></div>
            <div className="hero-stat-item">
              <span className="stat-number">12</span>
              <span className="stat-label">Property Types</span>
            </div>
            <div className="stat-divider"></div>
            <div className="hero-stat-item">
              <span className="stat-number">{contactPhone}</span>
              <span className="stat-label">Direct Enquiry Desk</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 8 CLICKABLE PROPERTY CATEGORIES (SVG ICONS) */}
      <section className="section-padding">
        <div className="container">
          <div className="section-title-wrap">
            <span className="eyebrow">Explore By Category</span>
            <h2>Our 8 Real Estate Services</h2>
            <p>Select a property category below to view matching opportunities across South India.</p>
          </div>

          <div className="service-categories-grid">
            {SERVICE_CATEGORIES.map((cat) => (
              <Link key={cat.id} to={getCategoryLink(cat)} className="service-category-card">
                <div className="service-cat-icon-box">
                  <CategoryIcon name={cat.icon} size={24} color="var(--primary)" />
                </div>
                <div className="service-cat-body">
                  <h3>{cat.title}</h3>
                  <p>{cat.subtitle}</p>
                </div>
                <ArrowRight size={16} className="service-cat-arrow" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. HIGHLIGHTS OF SOUTH INDIAN PROPERTIES (12+ LISTINGS) */}
      <section className="section-padding bg-surface-alt">
        <div className="container">
          <div className="section-header-flex">
            <div>
              <span className="eyebrow">Multi-City Showcase</span>
              <h2 className="section-title">Highlights of South Indian Properties</h2>
              <p className="section-subtitle">
                Featuring {combinedHighlights.length} affordable and luxury properties across Andhra Pradesh, Telangana, Bengaluru, and Chennai.
              </p>
            </div>
            <Link to="/properties" className="btn btn-secondary view-all-btn">
              <span>Browse All Listings</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="properties-grid">
            {combinedHighlights.map(property => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>

          <div className="mobile-center-cta" style={{ marginTop: '2.5rem', textAlign: 'center', display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/properties" className="btn btn-primary">
              <span>Browse All {properties.length} Properties</span>
              <ArrowRight size={16} />
            </Link>
            <Link to="/portfolio" className="btn btn-secondary">
              <span>View Full Portfolio</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. ALL 21 SOUTH INDIAN DESTINATIONS (20 CITIES + KORASAVADA/SRIKAKULAM HQ) */}
      <section className="section-padding">
        <div className="container">
          <div className="section-title-wrap">
            <span className="eyebrow">Andhra Pradesh • Telangana • South India</span>
            <h2>Explore All 21 South Indian Destinations</h2>
            <p>
              At least 4 individual property listings available in Korasavada / Srikakulam and all 20 major hubs.
            </p>
          </div>

          <div className="locations-grid">
            {SOUTH_INDIAN_LOCATIONS.map((loc, index) => {
              const cityCount = properties.filter(p =>
                (loc.city === 'Korasavada' && (p.district === 'Srikakulam' || p.city === 'Korasavada')) ||
                (p.city || '').toLowerCase() === loc.city.toLowerCase() ||
                (p.location || '').toLowerCase().includes(loc.city.toLowerCase())
              ).length;
              return (
                <Link
                  key={index}
                  to={`/properties?city=${encodeURIComponent(loc.city)}`}
                  className="location-card"
                >
                  <div className="location-card-img-box">
                    {loc.image ? (
                      <img
                        src={toWebImageUrl(loc.image)}
                        alt={loc.displayName}
                        className="location-card-img"
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          if (!e.currentTarget.dataset.origTried) {
                            e.currentTarget.dataset.origTried = '1';
                            e.currentTarget.src = loc.image;
                          } else {
                            e.currentTarget.style.display = 'none';
                          }
                        }}
                      />
                    ) : (
                      <div className="no-photo-placeholder">
                        <Building2 size={24} />
                        <span>Photo Pending</span>
                      </div>
                    )}
                  </div>
                  <div className="location-card-body">
                    <div>
                      <span className="location-count-badge">{loc.state} • {cityCount} Properties</span>
                      <h3 className="location-name">{loc.displayName}</h3>
                      <p className="location-tagline">{loc.tagline}</p>
                    </div>
                    <div className="location-arrow-circle">
                      <ArrowRight size={17} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. COMPANY PORTFOLIO & MANAGING DIRECTOR SECTION */}
      <section className="section-padding bg-surface-alt" id="about-arunodaya-portfolio">
        <div className="container">
          <div className="section-title-wrap" style={{ marginBottom: '2.25rem' }}>
            <span className="eyebrow">Company & Leadership</span>
            <h2>About {siteName}</h2>
            <p>Serving residential, commercial, rental, plot, and land requirements from our Srikakulam District Head Office.</p>
          </div>

          <div className="portfolio-section-grid">
            <div className="portfolio-details-card">
              <span className="eyebrow">Overview & Services</span>
              <h3 className="font-serif" style={{ marginBottom: '0.65rem' }}>South Indian Real Estate Advisory</h3>
              <p style={{ fontSize: '0.94rem', lineHeight: 1.7 }}>
                {siteName} connects buyers, tenants, and landowners with affordable apartments, independent houses,
                duplex homes, luxury villas, residential layouts, agricultural parcels, and commercial spaces across
                Andhra Pradesh, Telangana, Bengaluru, and Chennai.
              </p>

              <div className="portfolio-vm-grid">
                <div className="portfolio-vm-box">
                  <h4>Our Vision</h4>
                  <p>Helping clients evaluate South Indian property options through clarity, transparency, and reliable listing details.</p>
                </div>
                <div className="portfolio-vm-box">
                  <h4>Our Mission</h4>
                  <p>Making property discovery, buying, selling, and renting simpler with realistic INR options across 21 hubs.</p>
                </div>
              </div>

              <div className="portfolio-services-list">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}><CheckCircle2 size={15} color="var(--primary)" /> Residential Sales & Luxury Villas</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}><CheckCircle2 size={15} color="var(--primary)" /> Apartments & Rental Homes</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}><CheckCircle2 size={15} color="var(--primary)" /> Plots, Land & Commercial Space</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}><CheckCircle2 size={15} color="var(--primary)" /> Direct Consultation ({contactPhone})</div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link to="/portfolio" className="btn btn-primary btn-sm">View Full Portfolio</Link>
                <Link to="/about" className="btn btn-secondary btn-sm">About Us</Link>
                <Link to="/contact" className="btn btn-secondary btn-sm">Contact Us</Link>
              </div>
            </div>

            <aside className="md-profile-card">
              <div>
                <div className="md-profile-top">
                  <div className="md-avatar-badge">HR</div>
                  <div>
                    <span className="md-designation">Managing Director</span>
                    <h3 className="font-serif" style={{ fontSize: '1.45rem', margin: '0.1rem 0' }}>{mdName}</h3>
                    <div className="md-company">{siteName}</div>
                  </div>
                </div>

                <p style={{ fontSize: '0.9rem', lineHeight: 1.65 }}>
                  Overseeing {siteName}'s customer service, property advisory operations, and regional listings across
                  South India from our Srikakulam District Head Office.
                </p>

                <div className="md-focus-box">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.35rem' }}>
                    <Briefcase size={14} /> <span>Head Office</span>
                  </div>
                  <p style={{ fontSize: '0.84rem', margin: 0 }}>{officeAddress}</p>
                </div>
              </div>

              <div className="agent-contact-lines" style={{ paddingTop: '0.85rem', paddingBottom: 0, borderBottom: 'none' }}>
                <a href={`tel:${contactPhone}`} className="agent-contact-row">
                  <Phone size={15} color="var(--primary)" /><span>Primary Contact: {contactPhone}</span>
                </a>
                <a href={`mailto:${contactEmail}`} className="agent-contact-row">
                  <Mail size={15} color="var(--primary)" /><span>{contactEmail}</span>
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE US */}
      <section className="section-padding why-choose-section">
        <div className="container">
          <div className="why-choose-grid">
            <div className="why-choose-content">
              <span className="eyebrow eyebrow-light">The Arunodaya Standard</span>
              <h2 className="why-title">Transparent South Indian Real Estate Discovery</h2>
              <p className="why-desc">
                Headquartered at {officeAddress}, our team supports residential, rental, plot, agricultural land,
                and commercial requirements across 21 destinations.
              </p>

              <div className="pillars-list">
                <div className="pillar-item">
                  <div className="pillar-icon-box"><ShieldCheck size={24} /></div>
                  <div>
                    <h4>Admin Reviewed Listings</h4>
                    <p>Owner submissions go through review before publication to keep portal records clear.</p>
                  </div>
                </div>
                <div className="pillar-item">
                  <div className="pillar-icon-box"><Key size={24} /></div>
                  <div>
                    <h4>Affordable to Luxury Options</h4>
                    <p>Compare plots starting from ₹5–10 Lakhs alongside 2 BHK apartments, villas, and commercial spaces.</p>
                  </div>
                </div>
                <div className="pillar-item">
                  <div className="pillar-icon-box"><Award size={24} /></div>
                  <div>
                    <h4>Direct Support ({contactPhone})</h4>
                    <p>Reach our advisory desk directly via Call, WhatsApp Enquiry, or website contact forms.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="why-visual-wrap">
              <div className="why-main-image-wrap">
                <img
                  src={toWebImageUrl('/assets/properties/property-005/exterior.jpg')}
                  alt="South Indian Architecture"
                  className="why-main-image"
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    if (!e.currentTarget.dataset.origTried) {
                      e.currentTarget.dataset.origTried = '1';
                      e.currentTarget.src = '/assets/properties/property-005/exterior.jpg';
                    } else {
                      e.currentTarget.style.display = 'none';
                    }
                  }}
                />
                <div className="why-floating-badge">
                  <Building2 size={30} color="var(--primary)" />
                  <div>
                    <span className="floating-badge-number">21 Destinations</span>
                    <span className="floating-badge-text">AP • Telangana • South India</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CLIENT FEEDBACK & REVIEWS */}
      <section className="section-padding bg-surface-alt">
        <div className="container">
          <div className="section-title-wrap">
            <span className="eyebrow">Feedback</span>
            <h2>Client Reviews</h2>
            <p>Sample endorsements and visitor feedback stored in the database.</p>
          </div>

          <div className="testimonials-grid">
            {displayReviews.slice(0, 6).map((t) => (
              <div key={t.id} className="testimonial-card">
                <div className="testimonial-quote-icon"><Quote size={26} color="var(--primary)" /></div>
                <div className="testimonial-stars">
                  {[...Array(Number(t.rating) || 5)].map((_, i) => (
                    <Star key={i} size={16} fill="var(--gold)" color="var(--gold)" />
                  ))}
                </div>
                <p className="testimonial-quote">"{t.comment}"</p>
                <div className="testimonial-author">
                  <div className="avatar-circle" style={{ width: 42, height: 42, flexShrink: 0 }}>
                    {(t.reviewer_name || 'A').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="author-name">{t.reviewer_name}</h4>
                    <p className="author-role">{t.reviewer_role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {settings.allow_public_reviews !== 'false' && (
            <div className="review-submit-box">
              <h3 className="font-serif" style={{ marginBottom: '0.4rem' }}>Share Your Feedback</h3>
              <form onSubmit={handleReviewSubmit} className="review-inline-form">
                <input type="text" placeholder="Your Name *" value={reviewForm.reviewerName} onChange={e => setReviewForm({ ...reviewForm, reviewerName: e.target.value })} className="form-input" required />
                <input type="text" placeholder="City / Role (Optional)" value={reviewForm.reviewerRole} onChange={e => setReviewForm({ ...reviewForm, reviewerRole: e.target.value })} className="form-input" />
                <select value={reviewForm.rating} onChange={e => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })} className="form-select">
                  <option value={5}>5 Stars</option><option value={4}>4 Stars</option><option value={3}>3 Stars</option>
                </select>
                <input type="text" placeholder="Write your feedback *" value={reviewForm.comment} onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })} className="form-input" style={{ gridColumn: 'span 2' }} required />
                <button type="submit" className="btn btn-primary" disabled={submittingReview}><Send size={15} /><span>{submittingReview ? 'Posting...' : 'Post Review'}</span></button>
              </form>
            </div>
          )}
        </div>
      </section>

      {/* 8. CALL TO ACTION BANNER */}
      <section className="cta-banner-section">
        <div className="container">
          <div className="cta-banner-card">
            <div className="cta-content">
              <span className="eyebrow eyebrow-light">Arunodaya Advisory Desk • {contactPhone}</span>
              <h2 className="cta-title">Looking to Buy, Rent, or List a Property in South India?</h2>
              <p className="cta-text">Browse listings across all 21 destinations or call {contactPhone} for guidance.</p>
              <div className="cta-buttons-row">
                <Link to="/properties" className="btn btn-gold btn-lg"><Compass size={18} /><span>Browse All Properties</span></Link>
                <a href={`tel:${contactPhone}`} className="btn btn-outline-white btn-lg"><Phone size={18} /><span>Call {contactPhone}</span></a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
