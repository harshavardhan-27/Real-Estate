import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  Compass,
  CheckCircle2,
  Home as HomeIcon,
  Briefcase,
  Layers
} from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useProperties } from '../context/PropertyContext';
import { PropertyCard } from '../components/PropertyCard';
import {
  HEAD_OFFICE_ADDRESS,
  PRIMARY_CONTACT_PHONE,
  PRIMARY_CONTACT_EMAIL,
  PORTFOLIO_SHOWCASE_IMAGE,
  toWebImageUrl,
  SOUTH_INDIAN_LOCATIONS,
  PROPERTY_CATEGORIES
} from '../data/mockProperties';

export const Portfolio = () => {
  const { settings } = useSiteSettings();
  const { properties } = useProperties();

  const siteName = settings.site_name || 'Arunodaya Luxury Real Estate';
  const mdName = settings.admin_display_name || 'Harshavardhan Reddy';
  const officeAddress = settings.office_address || HEAD_OFFICE_ADDRESS;
  const phone = settings.contact_phone || PRIMARY_CONTACT_PHONE;
  const email = settings.contact_email || PRIMARY_CONTACT_EMAIL;

  const collectionSample = properties.slice(0, 6);

  return (
    <div className="page-wrapper portfolio-page">
      {/* 1. COMPANY INTRODUCTION & 2. COMPANY OVERVIEW */}
      <section className="section-padding portfolio-intro-section">
        <div className="container">
          <div className="portfolio-section-grid portfolio-intro-grid">
            <div className="portfolio-details-card">
              <span className="eyebrow">01 • Company Introduction</span>
              <h1 className="font-serif portfolio-intro-heading">Welcome to {siteName}</h1>
              <p style={{ fontSize: '0.98rem', lineHeight: 1.75, marginBottom: '1rem' }}>
                {siteName} is a South Indian real-estate consultancy focused on helping families, homeowners, tenants,
                and investors explore residential homes, commercial buildings, hospitality properties, agricultural parcels,
                and plotted layouts across Andhra Pradesh, Telangana, Bengaluru, and Chennai.
              </p>

              <span className="eyebrow" style={{ marginTop: '0.75rem' }}>02 • Company Overview</span>
              <p style={{ fontSize: '0.94rem', lineHeight: 1.75, color: 'var(--text-body)' }}>
                Operating from our Head Office at {officeAddress},
                we organize clear locality-level property information priced transparently in Indian Rupees (₹), making comparisons
                practical across metropolitan cities and fast-developing district towns alike.
              </p>

              {/* 3. Vision & 4. Mission */}
              <div className="portfolio-vm-grid">
                <div className="portfolio-vm-box">
                  <h4>03 • Our Vision</h4>
                  <p>To make discovering South Indian residential, commercial, and land opportunities straightforward through accurate information and attentive client care.</p>
                </div>
                <div className="portfolio-vm-box">
                  <h4>04 • Our Mission</h4>
                  <p>To simplify buying, selling, and renting properties with organized regional listings, honest locality context, and direct communication.</p>
                </div>
              </div>
            </div>

            <div className="portfolio-showcase-frame">
              <img
                src={toWebImageUrl(PORTFOLIO_SHOWCASE_IMAGE)}
                alt="Arunodaya Luxury Real Estate Portfolio Showcase"
                className="portfolio-showcase-img"
                decoding="async"
                onError={e => {
                  if (!e.currentTarget.dataset.origTried) {
                    e.currentTarget.dataset.origTried = '1';
                    e.currentTarget.src = PORTFOLIO_SHOWCASE_IMAGE;
                  } else {
                    e.currentTarget.style.display = 'none';
                  }
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. OUR VALUES & 6. OUR SERVICES */}
      <section className="section-padding bg-surface-alt">
        <div className="container">
          <div className="section-title-wrap">
            <span className="eyebrow">05 • Guiding Principles</span>
            <h2>Our Values</h2>
            <p>Practical standards that guide how we serve property seekers and owners.</p>
          </div>

          <div className="portfolio-values-grid" style={{ marginBottom: '3.25rem' }}>
            <div className="portfolio-division-card">
              <h3>Clarity</h3>
              <p>Present transparent Indian Rupee pricing and honest sample/verified locality descriptions.</p>
            </div>
            <div className="portfolio-division-card">
              <h3>Accountability</h3>
              <p>Ensure every buyer inquiry and owner listing submission receives timely, structured attention.</p>
            </div>
            <div className="portfolio-division-card">
              <h3>Regional Focus</h3>
              <p>Understand distinct districts, mandals, and urban markets across Andhra Pradesh, Telangana, Bengaluru, and Chennai.</p>
            </div>
            <div className="portfolio-division-card">
              <h3>Client Respect</h3>
              <p>Listen first to family, residential, rental, or business space needs without high-pressure sales tactics.</p>
            </div>
          </div>

          <div className="section-title-wrap">
            <span className="eyebrow">06 • Real Estate Capabilities</span>
            <h2>Our Services</h2>
          </div>

          {/* 7. Residential, 8. Commercial, 9. Luxury, 10. Rental, 11. Land & Plot */}
          <div className="portfolio-divisions-grid">
            <div className="portfolio-division-card">
              <HomeIcon size={24} color="var(--primary)" style={{ marginBottom: '0.65rem' }} />
              <h3>07 • Residential Properties</h3>
              <p>2 BHK and 3 BHK apartments, independent houses, and duplex homes designed for modern family living across Tier-1 and Tier-2 towns.</p>
            </div>
            <div className="portfolio-division-card">
              <Building2 size={24} color="var(--primary)" style={{ marginBottom: '0.65rem' }} />
              <h3>08 • Commercial Properties</h3>
              <p>Retail showrooms, office floor plates, hospitality assets, and standalone commercial buildings along main urban corridors.</p>
            </div>
            <div className="portfolio-division-card">
              <Layers size={24} color="var(--gold)" style={{ marginBottom: '0.65rem' }} />
              <h3>09 • Luxury Properties</h3>
              <p>4 BHK courtyard villas, sky penthouses, weekend farmhouses, and premium hotel properties with private outdoor spaces.</p>
            </div>
            <div className="portfolio-division-card">
              <Compass size={24} color="var(--primary)" style={{ marginBottom: '0.65rem' }} />
              <h3>10 • Rental Services</h3>
              <p>Affordable, mid-range, and executive residential and commercial leasing opportunities with clear monthly rental figures in ₹ INR.</p>
            </div>
            <div className="portfolio-division-card">
              <MapPin size={24} color="var(--primary)" style={{ marginBottom: '0.65rem' }} />
              <h3>11 • Land & Plot Investments</h3>
              <p>Residential layout plots and agricultural acreage identified clearly with Village, Mandal, and District details.</p>
            </div>
            <div className="portfolio-division-card">
              <CheckCircle2 size={24} color="var(--gold)" style={{ marginBottom: '0.65rem' }} />
              <h3>End-to-End Inquiry Support</h3>
              <p>Dedicated seller submission intake, buyer consultation scheduling, and property status management.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 12. LOCATIONS WE SERVE */}
      <section className="section-padding">
        <div className="container">
          <div className="section-title-wrap">
            <span className="eyebrow">12 • South Indian Network</span>
            <h2>Locations We Serve</h2>
            <p>Serving Srikakulam District and 20 prominent residential & commercial centres across South India.</p>
          </div>

          <div className="cities-chip-directory" style={{ marginTop: 0 }}>
            <div className="cities-chip-list">
              <Link to="/properties?locality=Korasavada" className="city-directory-chip">
                <MapPin size={13} /> <span>Korasavada (Srikakulam HQ)</span>
              </Link>
              {SOUTH_INDIAN_LOCATIONS.map(l => (
                <Link key={l.city} to={`/properties?city=${encodeURIComponent(l.city)}`} className="city-directory-chip">
                  <MapPin size={13} /> <span>{l.city}, {l.state}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 13. OUR PROPERTY COLLECTION */}
      <section className="section-padding bg-surface-alt">
        <div className="container">
          <div className="section-header-flex">
            <div>
              <span className="eyebrow">13 • Sample Showcase</span>
              <h2 className="section-title">Our Property Collection</h2>
              <p className="section-subtitle">
                Spanning {PROPERTY_CATEGORIES.length} property categories ({properties.length} live sample listings in INR).
              </p>
            </div>
            <Link to="/properties" className="btn btn-primary">
              <span>View All Properties</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="properties-grid">
            {collectionSample.map(p => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 14. MANAGING DIRECTOR PROFILE & 15. CONTACT INFORMATION */}
      <section className="section-padding">
        <div className="container">
          <div className="portfolio-section-grid">
            <aside className="md-profile-card">
              <div>
                <span className="eyebrow">14 • Leadership</span>
                <div className="md-profile-top" style={{ marginTop: '0.5rem' }}>
                  <div className="md-avatar-badge">HR</div>
                  <div>
                    <span className="md-designation">Managing Director</span>
                    <h3 className="font-serif" style={{ fontSize: '1.55rem', margin: '0.1rem 0' }}>{mdName}</h3>
                    <div className="md-company">{siteName}</div>
                  </div>
                </div>
                <p style={{ fontSize: '0.94rem', lineHeight: 1.7 }}>
                  Harshavardhan Reddy serves as Managing Director of {siteName}, guiding client service standards,
                  regional market curation across Andhra Pradesh, Telangana, Bengaluru, and Chennai, and oversight of buyer
                  and seller consultation operations.
                </p>
                <div className="md-focus-box">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.25rem' }}>
                    <Briefcase size={14} /> <span>Core Business Focus</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.85rem' }}>
                    Residential Sales, Rentals, Luxury Villas, Plots, Land Parcels & Commercial Real Estate across South India.
                  </p>
                </div>
              </div>
            </aside>

            <div className="portfolio-details-card">
              <span className="eyebrow">15 • Direct Contact</span>
              <h2 className="font-serif" style={{ marginBottom: '1rem' }}>Contact Information</h2>
              <div className="agent-contact-lines" style={{ borderTop: 'none', paddingTop: 0 }}>
                <div className="agent-contact-row" style={{ alignItems: 'flex-start' }}>
                  <MapPin size={18} color="var(--primary)" style={{ marginTop: 2 }} />
                  <div>
                    <strong style={{ display: 'block', color: 'var(--primary)' }}>Head Office</strong>
                    <span>{officeAddress}</span>
                  </div>
                </div>
                <div className="agent-contact-row">
                  <Phone size={17} color="var(--primary)" />
                  <span>{phone}</span>
                </div>
                <div className="agent-contact-row">
                  <Mail size={17} color="var(--primary)" />
                  <span>{email}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.85rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
                <Link to="/contact" className="btn btn-primary">Send an Inquiry</Link>
                <Link to="/properties" className="btn btn-secondary">Browse Listings</Link>
                <Link to="/" className="btn btn-secondary">Back to Home</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
