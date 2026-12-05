import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Mail,
  Phone,
  MapPin,
  Send,
  ShieldCheck,
  Award,
  Clock
} from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useToast } from '../context/ToastContext';
import {
  HEAD_OFFICE_ADDRESS,
  PRIMARY_CONTACT_PHONE,
  PRIMARY_CONTACT_EMAIL
} from '../data/mockProperties';

export const Footer = () => {
  const [email, setEmail] = useState('');
  const { settings } = useSiteSettings();
  const { showToast } = useToast();

  const siteName = settings.site_name || 'Arunodaya Luxury Real Estate';
  const adminName = settings.admin_display_name || 'Harshavardhan Reddy';

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    showToast(`Thank you for subscribing to ${siteName} private briefings.`, 'success');
    setEmail('');
  };

  return (
    <footer className="footer-wrap">
      {/* Upper Trust Strip */}
      <div className="footer-trust-strip">
        <div className="container footer-trust-grid">
          <div className="trust-item">
            <Award className="trust-icon" size={28} />
            <div>
              <h4>20 South Indian Locations</h4>
              <p>Sample residential & commercial showcase across AP & Telangana</p>
            </div>
          </div>
          <div className="trust-item">
            <ShieldCheck className="trust-icon" size={28} />
            <div>
              <h4>Structured Review Process</h4>
              <p>Managed under Director {adminName}</p>
            </div>
          </div>
          <div className="trust-item">
            <Clock className="trust-icon" size={28} />
            <div>
              <h4>Dedicated Client Desk</h4>
              <p>Responsive tour & valuation inquiry scheduling</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container footer-main">
        <div className="footer-grid">
          {/* Brand Column */}
          <div className="footer-col footer-col-brand">
            <div className="brand-logo footer-logo">
              <div className="logo-icon-wrap">
                <Building2 size={24} color="#D4AF37" strokeWidth={1.8} />
              </div>
              <div className="logo-text-wrap">
                <span className="brand-name font-serif">ARUNODAYA</span>
                <span className="brand-sub">LUXURY REAL ESTATE</span>
              </div>
            </div>
            <p className="footer-description">
              {siteName} connects discerning clients with extraordinary architectural estates,
              skyline penthouses, and waterfront sanctuaries across premier global markets.
            </p>
            <div className="footer-contact-info">
              <div className="contact-line">
                <MapPin size={16} />
                <span>Head Office: {settings.office_address || HEAD_OFFICE_ADDRESS}</span>
              </div>
              <div className="contact-line">
                <Phone size={16} />
                <span>{settings.contact_phone || PRIMARY_CONTACT_PHONE}</span>
              </div>
              <div className="contact-line">
                <Mail size={16} />
                <span>{settings.contact_email || PRIMARY_CONTACT_EMAIL}</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4 className="footer-heading">Navigation</h4>
            <ul className="footer-links">
              <li><Link to="/">Home Showcase</Link></li>
              <li><Link to="/properties">All Properties</Link></li>
              <li><Link to="/properties?status=For+Sale">Buy Property</Link></li>
              <li><Link to="/properties?status=For+Rent">Rent Property</Link></li>
              <li><Link to="/sell">Sell Property</Link></li>
              <li><Link to="/favorites">Saved Favourites</Link></li>
            </ul>
          </div>

          {/* Company & Advisors */}
          <div className="footer-col">
            <h4 className="footer-heading">Advisory & Company</h4>
            <ul className="footer-links">
              <li><Link to="/portfolio">Company Portfolio</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><Link to="/signin">Sign In</Link></li>
              <li><Link to="/register">Register Account</Link></li>
            </ul>
          </div>

          {/* Newsletter Subscribe */}
          <div className="footer-col footer-col-newsletter">
            <h4 className="footer-heading">Private Market Insights</h4>
            <p className="newsletter-text">
              Receive confidential off-market briefings, quarterly luxury valuation metrics, and newly listed estates directly.
            </p>
            <form onSubmit={handleSubscribe} className="newsletter-form">
              <input
                type="email"
                placeholder="Enter your private email..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="newsletter-input"
                required
              />
              <button type="submit" className="btn btn-gold newsletter-btn" aria-label="Subscribe">
                <Send size={16} />
              </button>
            </form>
            <span className="newsletter-sub">Managed by Super Admin {adminName}. Privacy guaranteed.</span>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="footer-bottom">
          <p className="copyright">
            © {new Date().getFullYear()} {siteName}. All rights reserved.
          </p>
          <div className="legal-links">
            <Link to="/about">About</Link>
            <span className="dot">•</span>
            <Link to="/contact">Contact</Link>
            <span className="dot">•</span>
            <Link to="/agents">Advisors</Link>
            <span className="dot">•</span>
            <span>Sample Demo Showcase</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
