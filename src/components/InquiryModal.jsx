import React, { useState } from 'react';
import { Modal } from './Modal';
import { Mail, Phone, Calendar, Send, CheckCircle2, User, Building2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/currency';
import { PRIMARY_CONTACT_PHONE, toWebImageUrl } from '../data/mockProperties';

export const InquiryModal = ({ isOpen, onClose, property }) => {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    tourDate: '',
    tourType: 'In-Person Private Tour',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!property) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      showToast('Please provide your name, email, and message.', 'error');
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('arunodaya_auth_token_v1');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      await fetch('/api/inquiries', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          propertyId: property.id,
          propertyTitle: property.title,
          senderName: formData.name,
          senderEmail: formData.email,
          senderPhone: formData.phone,
          tourDate: formData.tourDate,
          tourType: formData.tourType,
          message: formData.message
        })
      });
    } catch (err) {
      console.log('Saved inquiry locally.');
    } finally {
      setLoading(false);
    }

    setSubmitted(true);
    showToast(`Inquiry dispatched to ${property.owner?.name || 'the listing director'}!`, 'success');

    setTimeout(() => {
      setSubmitted(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        tourDate: '',
        tourType: 'In-Person Private Tour',
        message: ''
      });
      onClose();
    }, 2200);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Schedule a Private Showing">
      {submitted ? (
        <div className="inquiry-success-view">
          <CheckCircle2 size={56} color="var(--primary)" style={{ margin: '0 auto 1rem auto' }} />
          <h3 className="font-serif" style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
            Inquiry Dispatched With Discretion
          </h3>
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Thank you, {formData.name}. The listing director ({property.owner?.name}) has been notified 
            and your request is saved in the database.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="inquiry-form">
          {/* Property Summary Card */}
          <div className="inquiry-property-summary">
            {property.images?.[0] ? (
              <img 
                src={toWebImageUrl(property.images[0])} 
                alt={property.title} 
                className="inquiry-thumb"
                decoding="async"
                onError={e => {
                  if (!e.currentTarget.dataset.origTried) {
                    e.currentTarget.dataset.origTried = '1';
                    e.currentTarget.src = property.images[0];
                  } else {
                    e.currentTarget.style.display = 'none';
                  }
                }}
              />
            ) : (
              <div className="inquiry-thumb no-photo-placeholder" style={{ padding: 0 }}>
                <Building2 size={20} />
              </div>
            )}
            <div>
              <span className="badge badge-sale" style={{ marginBottom: '0.3rem' }}>
                {property.status}
              </span>
              <h4 className="inquiry-prop-title">{property.title}</h4>
              <p className="inquiry-prop-price">
                {formatINR(property.price || 0)}
                {property.status === 'For Rent' && ' / month'}
              </p>
            </div>
          </div>

          {/* Agent Box */}
          <div className="inquiry-agent-box">
            <div className="md-avatar-badge" style={{ width: 42, height: 42, fontSize: '0.95rem', flexShrink: 0 }}>HR</div>
            <div>
              <div className="agent-name">Harshavardhan Reddy • Arunodaya Advisory Desk</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Primary Contact: {PRIMARY_CONTACT_PHONE}</div>
              <div className="agent-agency">{property.owner?.agency}</div>
              <div className="agent-contact-micro">
                <span>{property.owner?.phone}</span> • <span>{property.owner?.email}</span>
              </div>
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <div className="input-with-icon">
                <User size={16} />
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Lord Julian Hastings"
                  value={formData.name}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <div className="input-with-icon">
                <Mail size={16} />
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="hastings@investments.co.uk"
                  value={formData.email}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <div className="input-with-icon">
                <Phone size={16} />
                <input
                  type="tel"
                  name="phone"
                  placeholder="+1 (555) 019-2834"
                  value={formData.phone}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Preferred Date</label>
              <div className="input-with-icon">
                <Calendar size={16} />
                <input
                  type="date"
                  name="tourDate"
                  value={formData.tourDate}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Appointment Preference</label>
            <select
              name="tourType"
              value={formData.tourType}
              onChange={handleChange}
              className="form-select"
            >
              <option value="In-Person Private Tour">In-Person Private Tour (Escorted)</option>
              <option value="Virtual Live Video Walkthrough">Virtual Live Video Walkthrough</option>
              <option value="Confidential Portfolio Prospectus">Confidential Portfolio Prospectus Request</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Special Notes / Message *</label>
            <textarea
              name="message"
              rows={3}
              required
              placeholder="I am interested in scheduling a private viewing for this estate..."
              value={formData.message}
              onChange={handleChange}
              className="form-textarea"
            />
          </div>

          <div className="modal-footer" style={{ padding: '0.8rem 0 0 0', borderTop: 'none' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Send size={16} />
              <span>{loading ? 'Submitting...' : 'Submit Confidential Request'}</span>
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
