import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2, MessageCircle } from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useToast } from '../context/ToastContext';
import { HEAD_OFFICE_ADDRESS, PRIMARY_CONTACT_PHONE, PRIMARY_CONTACT_EMAIL } from '../data/mockProperties';

export const ContactUs = () => {
  const { settings } = useSiteSettings();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const topicParam = searchParams.get('topic');
  const [formData, setFormData] = useState({
    senderName: '',
    senderEmail: '',
    senderPhone: '',
    subject: topicParam || 'Property Consultation',
    message: ''
  });
  useEffect(() => {
    if (topicParam) setFormData(prev => ({ ...prev, subject: topicParam }));
  }, [topicParam]);

  const phone = settings.contact_phone || PRIMARY_CONTACT_PHONE;
  const email = settings.contact_email || PRIMARY_CONTACT_EMAIL;
  const headOffice = settings.office_address || HEAD_OFFICE_ADDRESS;
  const rawDigits = phone.replace(/[^0-9]/g, '');
  const waHref = `https://wa.me/${rawDigits.length === 10 ? '91' + rawDigits : rawDigits}?text=${encodeURIComponent('Hello Arunodaya Luxury Real Estate, I would like a Property Consultation.')}`;
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.senderName.trim() || !formData.senderEmail.trim() || !formData.message.trim()) {
      showToast('Please complete all required fields.', 'error');
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyTitle: formData.subject,
          inquiryType: 'Contact',
          senderName: formData.senderName,
          senderEmail: formData.senderEmail,
          senderPhone: formData.senderPhone,
          tourType: 'General Contact Inquiry',
          message: formData.message
        })
      });
      if (!res.ok) throw new Error('Unable to submit inquiry.');
      setSent(true);
      showToast('Your message has been delivered to Arunodaya Concierge.', 'success');
    } catch (err) {
      showToast(err.message || 'Submission failed.', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="page-wrapper contact-page">
      <div className="page-header-banner">
        <div className="container">
          <span className="eyebrow eyebrow-light">Private Client Concierge</span>
          <h1 className="banner-title">Contact {settings.site_name || 'Arunodaya Luxury Real Estate'}</h1>
          <p className="banner-sub">
            Reach our senior advisory desks for private viewings, portfolio appraisals, or partnership inquiries.
          </p>
        </div>
      </div>

      <div className="container" style={{ marginTop: '-2.5rem' }}>
        <div className="sell-layout-grid">
          <div className="details-card-section" style={{ marginBottom: 0 }}>
            {sent ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                <CheckCircle2 size={58} color="var(--primary)" style={{ margin: '0 auto 1rem auto' }} />
                <h2 className="font-serif" style={{ marginBottom: '0.6rem' }}>Message Received</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1.8rem' }}>
                  Thank you, {formData.senderName}. Our concierge team will respond shortly.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setSent(false);
                    setFormData({ senderName: '', senderEmail: '', senderPhone: '', subject: 'Private Acquisition Consultation', message: '' });
                  }}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <span className="eyebrow">Direct Dispatch</span>
                <h2 className="font-serif" style={{ marginBottom: '1.5rem' }}>Send Us a Confidential Note</h2>

                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input type="text" required className="form-input" value={formData.senderName} onChange={e => setFormData({ ...formData, senderName: e.target.value })} placeholder="Your full name" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address *</label>
                    <input type="email" required className="form-input" value={formData.senderEmail} onChange={e => setFormData({ ...formData, senderEmail: e.target.value })} placeholder="name@domain.com" />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input type="tel" className="form-input" value={formData.senderPhone} onChange={e => setFormData({ ...formData, senderPhone: e.target.value })} placeholder="+91 / +1 ..." />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Inquiry Topic</label>
                    <select className="form-select" value={formData.subject} onChange={e => setFormData({ ...formData, subject: e.target.value })}>
                      <option value="Private Acquisition Consultation">Private Acquisition Consultation</option>
                      <option value="Luxury Rental & Corporate Lease">Luxury Rental & Corporate Lease</option>
                      <option value="Seller Valuation Request">Seller Valuation Request</option>
                      <option value="Press & Media Relations">Press & Media Relations</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Message *</label>
                  <textarea rows={5} required className="form-textarea" value={formData.message} onChange={e => setFormData({ ...formData, message: e.target.value })} placeholder="How may our advisory team assist you?" />
                </div>

                <button type="submit" className="btn btn-primary btn-lg" disabled={sending}>
                  <Send size={16} />
                  <span>{sending ? 'Dispatching...' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </div>

          <div className="sell-side-col">
            <div className="agent-card-sticky">
              <span className="eyebrow">Official Address</span>
              <h3 className="font-serif" style={{ marginBottom: '1.2rem' }}>Head Office & Support Desk</h3>

              <div className="pillars-list" style={{ gap: '1.2rem' }}>
                <div className="pillar-item">
                  <div className="pillar-icon-box" style={{ background: 'var(--primary-subtle)', color: 'var(--primary)' }}>
                    <MapPin size={20} />
                  </div>
                  <div>
                    <h4 style={{ color: 'var(--text-main)', fontSize: '1rem' }}>Head Office</h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{headOffice}</p>
                  </div>
                </div>
                <div className="pillar-item">
                  <div className="pillar-icon-box" style={{ background: 'var(--primary-subtle)', color: 'var(--primary)' }}>
                    <Phone size={20} />
                  </div>
                  <div>
                    <h4 style={{ color: 'var(--text-main)', fontSize: '1rem' }}>Primary Contact Number</h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{phone}</p>
                  </div>
                </div>
                <div className="pillar-item">
                  <div className="pillar-icon-box" style={{ background: 'var(--primary-subtle)', color: 'var(--primary)' }}>
                    <Mail size={20} />
                  </div>
                  <div>
                    <h4 style={{ color: 'var(--text-main)', fontSize: '1rem' }}>Advisory Email</h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{email}</p>
                  </div>
                </div>
                <div className="pillar-item">
                  <div className="pillar-icon-box" style={{ background: 'var(--primary-subtle)', color: 'var(--primary)' }}>
                    <Clock size={20} />
                  </div>
                  <div>
                    <h4 style={{ color: 'var(--text-main)', fontSize: '1rem' }}>Hours</h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Mon – Sun: 9:00 AM – 8:00 PM</p>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1.35rem' }}>
                <a href={`tel:${rawDigits}`} className="btn btn-primary" style={{ width: '100%' }}>
                  <Phone size={16} /> <span>Call Now ({phone})</span>
                </a>
                <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn btn-gold" style={{ width: '100%' }}>
                  <MessageCircle size={16} /> <span>WhatsApp Enquiry</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
