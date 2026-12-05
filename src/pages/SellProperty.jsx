import React, { useState } from 'react';
import { Tag, CheckCircle2, ShieldCheck, TrendingUp, Award, Send } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { SOUTH_INDIAN_LOCATIONS, PROPERTY_CATEGORIES } from '../data/mockProperties';

export const SellProperty = () => {
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    sellerName: '',
    sellerEmail: '',
    sellerPhone: '',
    propertyTitle: '',
    propertyType: '4 BHK Luxury Villa',
    location: 'Hyderabad, Telangana',
    address: '',
    expectedPrice: '',
    bedrooms: '4',
    bathrooms: '4',
    areaSqFt: '4500',
    imageUrl: '',
    description: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.sellerName.trim() || !formData.sellerEmail.trim() || !formData.propertyTitle.trim() || !formData.location.trim() || !formData.expectedPrice) {
      showToast('Please fill in all required property and contact fields.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/seller-inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Submission failed.');
      }
      setSubmitted(true);
      showToast('Property listing submitted for Super Admin approval!', 'success');
    } catch (err) {
      showToast(err.message || 'Unable to submit right now.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper sell-page">
      <div className="page-header-banner">
        <div className="container">
          <span className="eyebrow eyebrow-light">Private Client Representation</span>
          <h1 className="banner-title">Sell Your Residence With Arunodaya</h1>
          <p className="banner-sub">
            Submit your architectural estate for confidential valuation, bespoke staging advisory, and approval into our global portfolio.
          </p>
        </div>
      </div>

      <div className="container" style={{ marginTop: '-2.5rem' }}>
        <div className="sell-layout-grid">
          {/* Left Form Card */}
          <div className="details-card-section" style={{ marginBottom: 0 }}>
            {submitted ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                <CheckCircle2 size={60} color="var(--primary)" style={{ margin: '0 auto 1rem auto' }} />
                <h2 className="font-serif" style={{ marginBottom: '0.75rem' }}>
                  Submission Received by Arunodaya Advisory
                </h2>
                <p style={{ color: 'var(--text-muted)', maxWidth: 480, margin: '0 auto 2rem auto' }}>
                  Thank you, <strong>{formData.sellerName}</strong>. Your property <em>"{formData.propertyTitle}"</em> is now queued in the Seller Inquiries console for review and approval by our Super Admin.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({
                      sellerName: '', sellerEmail: '', sellerPhone: '', propertyTitle: '',
                      propertyType: 'Luxury Villa', location: 'Hyderabad, Telangana', address: '', expectedPrice: '',
                      bedrooms: '4', bathrooms: '4', areaSqFt: '3500', imageUrl: '', description: ''
                    });
                  }}
                >
                  Submit Another Residence
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <span className="eyebrow">Confidential Listing Dossier</span>
                <h2 className="font-serif" style={{ marginBottom: '1.5rem' }}>Property & Seller Details</h2>

                <div className="form-row-3">
                  <div className="form-group">
                    <label className="form-label">Owner / Seller Name *</label>
                    <input type="text" name="sellerName" required value={formData.sellerName} onChange={handleChange} className="form-input" placeholder="e.g. Vikramaditya Rao" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address *</label>
                    <input type="email" name="sellerEmail" required value={formData.sellerEmail} onChange={handleChange} className="form-input" placeholder="owner@domain.com" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input type="tel" name="sellerPhone" value={formData.sellerPhone} onChange={handleChange} className="form-input" placeholder="+91 98490 00000" />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label">Property Title *</label>
                    <input type="text" name="propertyTitle" required value={formData.propertyTitle} onChange={handleChange} className="form-input" placeholder="e.g. Emerald Crest Villa" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Expected Price (₹ INR) *</label>
                    <input type="number" name="expectedPrice" required min="1" value={formData.expectedPrice} onChange={handleChange} className="form-input" placeholder="e.g. 12500000" />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label">Property Category</label>
                    <select name="propertyType" value={formData.propertyType} onChange={handleChange} className="form-select">
                      {PROPERTY_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Location (South India) *</label>
                    <select name="location" required value={formData.location} onChange={handleChange} className="form-select">
                      {SOUTH_INDIAN_LOCATIONS.map(l => (
                        <option key={l.label} value={l.label}>{l.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Full Street Address</label>
                  <input type="text" name="address" value={formData.address} onChange={handleChange} className="form-input" placeholder="Street, enclave, postal code" />
                </div>

                <div className="form-row-3">
                  <div className="form-group">
                    <label className="form-label">Bedrooms</label>
                    <input type="number" name="bedrooms" min="1" value={formData.bedrooms} onChange={handleChange} className="form-input" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Bathrooms</label>
                    <input type="number" name="bathrooms" min="1" step="0.5" value={formData.bathrooms} onChange={handleChange} className="form-input" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Area (Sq Ft)</label>
                    <input type="number" name="areaSqFt" min="200" value={formData.areaSqFt} onChange={handleChange} className="form-input" />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Showcase Image Path or URL (Optional)</label>
                  <input type="text" name="imageUrl" value={formData.imageUrl} onChange={handleChange} className="form-input" placeholder="/assets/properties/property-001/exterior.jpg or https://..." />
                </div>

                <div className="form-group">
                  <label className="form-label">Architectural Description & Key Highlights</label>
                  <textarea name="description" rows={4} value={formData.description} onChange={handleChange} className="form-textarea" placeholder="Describe architecture, bespoke materials, acreage, and views..." />
                </div>

                <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                  <Send size={17} />
                  <span>{submitting ? 'Submitting Dossier...' : 'Submit Property for Approval'}</span>
                </button>
              </form>
            )}
          </div>

          {/* Right Advisory Highlights */}
          <div className="sell-side-col">
            <div className="agent-card-sticky">
              <span className="eyebrow">Why Sell With Arunodaya</span>
              <h3 className="font-serif" style={{ marginBottom: '1rem' }}>Bespoke Seller Representation</h3>
              <div className="pillars-list" style={{ gap: '1.25rem' }}>
                <div className="pillar-item">
                  <div className="pillar-icon-box" style={{ background: 'var(--primary-subtle)', color: 'var(--primary)' }}>
                    <TrendingUp size={20} />
                  </div>
                  <div>
                    <h4 style={{ color: 'var(--text-main)', fontSize: '1rem' }}>Precision Valuation</h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>Data-backed comparative appraisals across luxury enclaves.</p>
                  </div>
                </div>
                <div className="pillar-item">
                  <div className="pillar-icon-box" style={{ background: 'var(--primary-subtle)', color: 'var(--primary)' }}>
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <h4 style={{ color: 'var(--text-main)', fontSize: '1rem' }}>Qualified Buyers Only</h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>Every private showing is pre-vetted for financial readiness.</p>
                  </div>
                </div>
                <div className="pillar-item">
                  <div className="pillar-icon-box" style={{ background: 'var(--primary-subtle)', color: 'var(--primary)' }}>
                    <Award size={20} />
                  </div>
                  <div>
                    <h4 style={{ color: 'var(--text-main)', fontSize: '1rem' }}>Super Admin Verification</h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>Listings are personally approved and curated for maximum prestige.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
