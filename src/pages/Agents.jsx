import React, { useState, useEffect } from 'react';
import { Mail, Phone, Star, Award, ShieldCheck, Send, CheckCircle2 } from 'lucide-react';
import { Modal } from '../components/Modal';
import { useToast } from '../context/ToastContext';

export const Agents = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: '' });
  const { showToast } = useToast();

  useEffect(() => {
    fetch('/api/agents')
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data)) setAgents(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyTitle: `Advisor Consultation: ${selectedAgent.name}`,
          inquiryType: 'Buyer',
          senderName: contactForm.name,
          senderEmail: contactForm.email,
          senderPhone: contactForm.phone,
          tourType: 'Advisor Consultation',
          message: contactForm.message
        })
      });
      if (!res.ok) throw new Error('Failed to send inquiry.');
      showToast(`Consultation request sent to ${selectedAgent.name}.`, 'success');
      setSelectedAgent(null);
      setContactForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      showToast(err.message || 'Unable to send request.', 'error');
    }
  };

  return (
    <div className="page-wrapper agents-page">
      <div className="page-header-banner">
        <div className="container">
          <span className="eyebrow eyebrow-light">Senior Private Advisors</span>
          <h1 className="banner-title">Arunodaya Luxury Real Estate Agents</h1>
          <p className="banner-sub">
            Connect with our accredited portfolio specialists representing premier residences worldwide.
          </p>
        </div>
      </div>

      <div className="container" style={{ marginTop: '-2.5rem' }}>
        {loading ? (
          <div className="no-results-card"><p>Loading luxury advisors...</p></div>
        ) : agents.length === 0 ? (
          <div className="no-results-card"><p>No active advisors found.</p></div>
        ) : (
          <div className="agents-grid">
            {agents.map(agent => (
              <article key={agent.id} className="agent-directory-card">
                <div className="agent-card-top">
                  <img
                    src={agent.avatar || '/assets/properties/Main%20photo.png'}
                    alt={agent.name}
                    className="agent-dir-avatar"
                    onError={e => { if (!e.currentTarget.dataset.fb) { e.currentTarget.dataset.fb = '1'; e.currentTarget.src = '/assets/properties/Main%20photo.png'; } }}
                  />
                  <div className="agent-rating-pill">
                    <Star size={14} fill="var(--gold-accent)" color="var(--gold-accent)" />
                    <span>{Number(agent.rating || 4.9).toFixed(2)}</span>
                  </div>
                </div>

                <div className="agent-dir-body">
                  <div className="agent-verified-badge" style={{ marginBottom: '0.35rem' }}>
                    <ShieldCheck size={14} color="var(--primary)" />
                    <span>Sample Advisor Profile</span>
                  </div>
                  <h3 className="font-serif" style={{ fontSize: '1.45rem' }}>{agent.name}</h3>
                  <p className="agent-dir-title">{agent.title}</p>
                  <p className="agent-dir-bio">{agent.bio}</p>

                  <div className="agent-metrics-strip">
                    <div>
                      <strong>{agent.experience_years || 5}+ Yrs</strong>
                      <span>Experience</span>
                    </div>
                    <div>
                      <strong>{agent.deals_closed || 0}</strong>
                      <span>Closed Deals</span>
                    </div>
                    <div>
                      <strong>{agent.specialty ? agent.specialty.split('&')[0].trim() : 'Luxury'}</strong>
                      <span>Focus</span>
                    </div>
                  </div>

                  <div className="agent-contact-lines" style={{ marginBottom: '1rem' }}>
                    <a href={`tel:${agent.phone}`} className="agent-contact-row">
                      <Phone size={15} /> <span>{agent.phone}</span>
                    </a>
                    <a href={`mailto:${agent.email}`} className="agent-contact-row">
                      <Mail size={15} /> <span>{agent.email}</span>
                    </a>
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                    onClick={() => setSelectedAgent(agent)}
                  >
                    <Send size={15} />
                    <span>Request Consultation</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(selectedAgent)}
        onClose={() => setSelectedAgent(null)}
        title={`Consult With ${selectedAgent?.name || 'Advisor'}`}
      >
        <form onSubmit={handleContactSubmit}>
          <div className="form-group">
            <label className="form-label">Your Full Name *</label>
            <input type="text" required className="form-input" value={contactForm.name} onChange={e => setContactForm({ ...contactForm, name: e.target.value })} placeholder="Full name" />
          </div>
          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input type="email" required className="form-input" value={contactForm.email} onChange={e => setContactForm({ ...contactForm, email: e.target.value })} placeholder="email@domain.com" />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input type="tel" className="form-input" value={contactForm.phone} onChange={e => setContactForm({ ...contactForm, phone: e.target.value })} placeholder="+1 / +91 ..." />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Message *</label>
            <textarea rows={4} required className="form-textarea" value={contactForm.message} onChange={e => setContactForm({ ...contactForm, message: e.target.value })} placeholder="Share your acquisition or advisory requirements..." />
          </div>
          <div className="modal-footer" style={{ borderTop: 'none', padding: '0.5rem 0 0 0' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setSelectedAgent(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Send Consultation Request</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
