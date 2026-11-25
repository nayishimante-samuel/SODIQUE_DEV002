import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, BookOpen, ClipboardCheck, FileStack, GraduationCap, Mail,
  Phone, Presentation, Sparkles, Users, Wrench, Globe2, Landmark, MessageSquare
} from 'lucide-react';
import api, { apiErrorMessage } from '../services/api';
import { useSite } from '../context/SiteContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { ErrorState, LoadingState } from '../components/States';
import { truncate } from '../utils/resources';

const icons = { BookOpen, GraduationCap, Users, Wrench, ClipboardCheck, FileStack, Presentation, Landmark, Globe2, Mail, Sparkles };

export default function Services() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { settings } = useSite();
  usePageMeta('Educational Services', 'Educational support services available through SAMUEL EDUCATION HUB.');

  const load = async () => {
    setLoading(true);
    try {
      const response = await api.get('/public/services', { params: { limit: 50 } });
      setItems(response.data.items || []);
      setError('');
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="services-page">
      <div className="page-hero">
        <div className="container">
          <nav className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>Services</span></nav>
          <span className="eyebrow">Support for learning</span>
          <h1>Educational services</h1>
          <p>Practical academic support for students, teachers and educational institutions in Rwanda.</p>
        </div>
      </div>

      <div className="container page-block">
        {error ? <ErrorState message={error} onRetry={load} /> : loading ? <LoadingState /> : items.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon"><Sparkles size={27} /></span>
            <h3>Services are being prepared</h3>
            <p>The administrator has not published service listings yet. You can still contact the library team for assistance.</p>
            <Link to="/contact" className="btn btn-primary btn-sm"><MessageSquare size={15} /> Contact the library</Link>
          </div>
        ) : (
          <div className="service-grid service-grid-large">
            {items.map((service) => {
              const Icon = icons[service.icon] || Sparkles;
              return (
                <article className="service-card service-card-large" key={service.id}>
                  <span className="service-icon"><Icon size={23} /></span>
                  <h2>{service.title}</h2>
                  <p>{truncate(service.description, 280)}</p>
                  <div className="service-actions">
                    {service.contactEmail && <a href={`mailto:${service.contactEmail}`}><Mail size={14} /> Email</a>}
                    {service.contactPhone && <a href={`tel:${service.contactPhone}`}><Phone size={14} /> Call</a>}
                    {service.linkUrl && <a href={service.linkUrl} target="_blank" rel="noreferrer">Learn more <ArrowRight size={13} /></a>}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="contact-cta">
          <div>
            <span className="eyebrow">Need help?</span>
            <h2>Talk to SAMUEL EDUCATION HUB</h2>
            <p>Ask about resources, share a correction, or request educational support. No account is required.</p>
          </div>
          <div className="contact-cta-actions">
            <Link to="/contact" className="btn btn-primary"><MessageSquare size={16} /> Send a message</Link>
            <a href={`mailto:${settings.contactEmail}`} className="btn btn-outline"><Mail size={16} /> Email us</a>
          </div>
        </div>
      </div>
    </div>
  );
}
