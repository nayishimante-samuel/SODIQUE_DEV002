import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock3, Mail, MapPin, MessageSquare, Phone, Send, ShieldCheck
} from 'lucide-react';
import api, { apiErrorMessage } from '../services/api';
import { useSite } from '../context/SiteContext';
import { usePageMeta } from '../hooks/usePageMeta';

const initialForm = { name: '', email: '', phone: '', subject: '', message: '' };

export default function Contact() {
  const { settings } = useSite();
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  usePageMeta('Contact Us', 'Contact SAMUEL EDUCATION HUB in Kigali, Rwanda.');

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setSuccess('');
    setError('');
    try {
      const response = await api.post('/public/contact', form);
      setSuccess(response.data.message || 'Your message has been sent.');
      setForm(initialForm);
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="contact-page">
      <div className="page-hero">
        <div className="container">
          <nav className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>Contact us</span></nav>
          <span className="eyebrow">We are here to help</span>
          <h1>Contact SAMUEL EDUCATION HUB</h1>
          <p>Send a question, suggest a resource, report a problem or ask for educational support.</p>
        </div>
      </div>

      <div className="container contact-layout page-block">
        <section className="contact-form-card">
          <div className="contact-form-head">
            <span className="contact-icon"><MessageSquare size={20} /></span>
            <div><h2>Send a message</h2><p>No account or sign-in is required.</p></div>
          </div>
          <form onSubmit={submit} className="contact-form">
            <div className="form-row">
              <label>
                <span>Your name *</span>
                <input type="text" required minLength={2} maxLength={100} value={form.name} onChange={update('name')} placeholder="Full name" />
              </label>
              <label>
                <span>Email address *</span>
                <input type="email" required maxLength={254} value={form.email} onChange={update('email')} placeholder="you@example.com" />
              </label>
            </div>
            <div className="form-row">
              <label>
                <span>Phone number <em>(optional)</em></span>
                <input type="tel" maxLength={30} value={form.phone} onChange={update('phone')} placeholder="e.g. 078…" />
              </label>
              <label>
                <span>Subject *</span>
                <input type="text" required minLength={3} maxLength={150} value={form.subject} onChange={update('subject')} placeholder="How can we help?" />
              </label>
            </div>
            <label>
              <span>Message *</span>
              <textarea required minLength={10} maxLength={3000} rows={7} value={form.message} onChange={update('message')} placeholder="Write your message here…" />
            </label>
            <div className="contact-form-footer">
              <span><ShieldCheck size={14} /> Your details are used only to respond to your message.</span>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Send size={15} /> {submitting ? 'Sending…' : 'Send message'}
              </button>
            </div>
            {success && <p className="form-success" role="status">{success}</p>}
            {error && <p className="form-error" role="alert">{error}</p>}
          </form>
        </section>

        <aside className="contact-info-column">
          <div className="contact-info-card">
            <h2>Contact information</h2>
            <a href={`mailto:${settings.contactEmail}`}>
              <span><Mail size={18} /></span>
              <div><small>Email</small><strong>{settings.contactEmail}</strong></div>
            </a>
            <a href={`tel:${settings.phone}`}>
              <span><Phone size={18} /></span>
              <div><small>Phone</small><strong>{settings.phone}</strong></div>
            </a>
            <div>
              <span><MapPin size={18} /></span>
              <div><small>Location</small><strong>{settings.location}</strong></div>
            </div>
            <div>
              <span><Clock3 size={18} /></span>
              <div><small>Library access</small><strong>Open online all day, every day</strong></div>
            </div>
          </div>
          <div className="contact-note-card">
            <h3>Before you write</h3>
            <p>
              For resource suggestions, include the subject, class or trade and a short description.
              For corrections, include the resource title and the page or section involved.
            </p>
            <Link to="/announcements">Read library announcements →</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
