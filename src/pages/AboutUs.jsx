import React from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  CheckCircle2,
  Building2,
  Compass,
  ShieldCheck
} from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import {
  HEAD_OFFICE_ADDRESS,
  PRIMARY_CONTACT_PHONE,
  PRIMARY_CONTACT_EMAIL,
  SOUTH_INDIAN_LOCATIONS
} from '../data/mockProperties';

export const AboutUs = () => {
  const { settings } = useSiteSettings();

  const siteName = settings.site_name || 'Arunodaya Luxury Real Estate';
  const mdName = settings.admin_display_name || 'Harshavardhan Reddy';
  const headOffice = settings.office_address || HEAD_OFFICE_ADDRESS;
  const phone = settings.contact_phone || PRIMARY_CONTACT_PHONE;
  const email = settings.contact_email || PRIMARY_CONTACT_EMAIL;

  const services = [
    'Residential Property Sales',
    'Luxury Villas',
    'Apartment Sales',
    'Property Rentals',
    'Commercial Real Estate',
    'Residential Plots',
    'Land Opportunities',
    'Property Consultation'
  ];

  const whyChoosePoints = [
    { title: 'Customer-Focused Service', text: 'Every buyer, tenant, and property owner receives courteous guidance tailored to their practical requirements.' },
    { title: 'Clear Property Information', text: 'Listings highlight property type, locality, mandal, district, area specifications, and pricing in Indian Rupees (₹).' },
    { title: 'Multiple Property Categories', text: 'Browse apartments, independent houses, duplexes, luxury villas, plots, agricultural land, hotels, and commercial spaces.' },
    { title: 'South Indian Property Coverage', text: 'Structured listings span Andhra Pradesh, Telangana, Bengaluru, and Chennai across both metro centres and regional towns.' },
    { title: 'Easy Property Discovery', text: 'Search directly by State, District, City, Mandal, Village or Locality, budget range, and sale or rental preference.' },
    { title: 'Professional Inquiry Support', text: 'Buyer inquiries and seller submissions are tracked cleanly in our management system for responsive follow-up.' }
  ];

  return (
    <div className="page-wrapper about-page">
      <div className="page-header-banner">
        <div className="container">
          <span className="eyebrow eyebrow-light">Corporate Profile</span>
          <h1 className="banner-title">About {siteName}</h1>
          <p className="banner-sub">
            Head Office: {headOffice}
          </p>
        </div>
      </div>

      {/* A. WHO WE ARE & B. OUR STORY */}
      <section className="section-padding">
        <div className="container">
          <div className="portfolio-section-grid">
            <div className="portfolio-details-card">
              <span className="eyebrow">Who We Are</span>
              <h2 className="font-serif" style={{ marginBottom: '0.75rem' }}>
                A Property-Focused Business Serving South India
              </h2>
              <p style={{ fontSize: '0.98rem', lineHeight: 1.75, marginBottom: '1.25rem' }}>
                {siteName} is a South Indian real-estate business dedicated to helping families, individual buyers,
                tenants, and businesses explore residential, commercial, rental, and land opportunities across Andhra Pradesh,
                Telangana, Bengaluru, and Chennai.
              </p>

              <span className="eyebrow">Our Story</span>
              <h3 className="font-serif" style={{ marginBottom: '0.6rem' }}>Rooted in Srikakulam District, Serving South India</h3>
              <p style={{ fontSize: '0.94rem', lineHeight: 1.75, marginBottom: '1.25rem' }}>
                Operating from our Head Office at {headOffice},
                {siteName} was shaped around a straightforward observation: people searching for homes, plots, farmland, or rentals
                deserve clear locality-specific details rather than vague city-only labels. We organize property details across villages,
                mandals, districts, and major urban centres so clients can compare residential, commercial, and land options comfortably.
              </p>

              {/* C. OUR VISION & D. OUR MISSION */}
              <div className="portfolio-vm-grid">
                <div className="portfolio-vm-box">
                  <h4>Our Vision</h4>
                  <p>
                    To help customers discover suitable residential, commercial, rental, and land opportunities through transparency,
                    attentive customer service, and dependable property information.
                  </p>
                </div>
                <div className="portfolio-vm-box">
                  <h4>Our Mission</h4>
                  <p>
                    To make property discovery, buying, selling, and renting simpler and more structured for families and property owners
                    across South India.
                  </p>
                </div>
              </div>
            </div>

            {/* H. MANAGING DIRECTOR PROFILE */}
            <aside className="md-profile-card">
              <div>
                <span className="eyebrow">Leadership</span>
                <div className="md-profile-top" style={{ marginTop: '0.5rem' }}>
                  <div className="md-avatar-badge">HR</div>
                  <div>
                    <span className="md-designation">Managing Director</span>
                    <h3 className="font-serif" style={{ fontSize: '1.5rem', margin: '0.1rem 0' }}>{mdName}</h3>
                    <div className="md-company">{siteName}</div>
                  </div>
                </div>

                <p style={{ fontSize: '0.93rem', lineHeight: 1.7 }}>
                  Harshavardhan Reddy serves as the Managing Director of {siteName}, overseeing client communication,
                  property listing administration, and advisory operations for buyers, tenants, and sellers across South India.
                </p>

                <div className="md-focus-box">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.35rem' }}>
                    <Building2 size={14} /> <span>Head Office</span>
                  </div>
                  <p style={{ fontSize: '0.86rem', margin: 0 }}>{headOffice}</p>
                </div>
              </div>

              <div className="agent-contact-lines" style={{ paddingTop: '0.85rem', paddingBottom: 0, borderBottom: 'none' }}>
                <div className="agent-contact-row"><Phone size={15} color="var(--primary)" /> <span>{phone}</span></div>
                <div className="agent-contact-row"><Mail size={15} color="var(--primary)" /> <span>{email}</span></div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
                <Link to="/portfolio" className="btn btn-primary btn-sm">View Full Portfolio</Link>
                <Link to="/contact" className="btn btn-secondary btn-sm">Contact Us</Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* E. OUR SERVICES */}
      <section className="section-padding bg-surface-alt">
        <div className="container">
          <div className="section-title-wrap">
            <span className="eyebrow">Capabilities</span>
            <h2>Our Services</h2>
            <p>Comprehensive property support across sales, rentals, plots, and consultation.</p>
          </div>

          <div className="portfolio-divisions-grid">
            {services.map((srv) => (
              <div key={srv} className="portfolio-division-card" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1.2rem 1.35rem' }}>
                <CheckCircle2 size={20} color="var(--primary)" style={{ flexShrink: 0 }} />
                <strong style={{ fontSize: '0.98rem', color: 'var(--text-main)' }}>{srv}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* F. WHY CHOOSE US? */}
      <section className="section-padding">
        <div className="container">
          <div className="section-title-wrap">
            <span className="eyebrow">Client Value</span>
            <h2>Why Choose Us?</h2>
            <p>Practical standards built around clarity, responsiveness, and South Indian property focus.</p>
          </div>

          <div className="portfolio-divisions-grid">
            {whyChoosePoints.map((item) => (
              <div key={item.title} className="portfolio-division-card">
                <ShieldCheck size={22} color="var(--gold)" style={{ marginBottom: '0.6rem' }} />
                <h3>{item.title}</h3>
                <p style={{ fontSize: '0.9rem' }}>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* G. AREAS WE SERVE */}
      <section className="section-padding bg-surface-alt">
        <div className="container">
          <div className="section-title-wrap">
            <span className="eyebrow">Regional Footprint</span>
            <h2>Areas We Serve</h2>
            <p>Covering Srikakulam District and 20 major property centres across Andhra Pradesh, Telangana, Bengaluru, and Chennai.</p>
          </div>

          <div className="cities-chip-directory" style={{ marginTop: 0 }}>
            <div className="cities-chip-list">
              <Link to="/properties?locality=Korasavada" className="city-directory-chip">
                <MapPin size={13} /> <span>Korasavada, Pathapatnam, Srikakulam</span>
              </Link>
              {SOUTH_INDIAN_LOCATIONS.map(l => (
                <Link key={l.city} to={`/properties?city=${encodeURIComponent(l.city)}`} className="city-directory-chip">
                  <MapPin size={13} /> <span>{l.city}, {l.state}</span>
                </Link>
              ))}
            </div>
            <div style={{ marginTop: '1.4rem', display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
              <Link to="/properties" className="btn btn-primary btn-sm">
                <Compass size={15} /> <span>Explore All Listings</span>
              </Link>
              <Link to="/portfolio" className="btn btn-secondary btn-sm">
                <span>View Company Portfolio</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
