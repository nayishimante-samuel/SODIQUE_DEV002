import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LockKeyhole, Mail, MapPin, Phone, Facebook, Instagram, Youtube, Linkedin,
  ArrowRight, BookOpen, FileText, GraduationCap, ExternalLink
} from 'lucide-react';
import Logo from './Logo';
import { useSite } from '../context/SiteContext';

function parseList(value, fallback) {
  try {
    const parsed = JSON.parse(value || 'null');
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function AdminAccess() {
  const navigate = useNavigate();
  const activation = useRef({ count: 0, last: 0 });

  const activate = () => {
    const now = Date.now();
    if (now - activation.current.last > 1500) activation.current.count = 0;
    activation.current.count += 1;
    activation.current.last = now;
    if (activation.current.count >= 4) {
      activation.current = { count: 0, last: 0 };
      navigate('/admin/login');
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      activate();
    }
  };

  return (
    <button
      type="button"
      className="footer-admin"
      onClick={activate}
      onKeyDown={handleKeyDown}
      aria-label="Administrator access. Click four times, or press Enter four times, to open the secure admin sign-in."
      title="Site administration"
    >
      <LockKeyhole size={12} />
      <span>Admin</span>
    </button>
  );
}

export default function Footer() {
  const { settings } = useSite();
  const related = parseList(settings.relatedContent, [
    'Featured Books', 'Latest Notes', 'TVET Notes', 'Science Notes',
    'Primary Notes', 'Secondary Notes', 'TTC Resources', 'Past Papers'
  ]);

  const socials = [
    { label: 'Facebook', href: settings.facebook, icon: Facebook },
    { label: 'Instagram', href: settings.instagram, icon: Instagram },
    { label: 'YouTube', href: settings.youtube, icon: Youtube },
    { label: 'LinkedIn', href: settings.linkedin, icon: Linkedin }
  ].filter((item) => item.href);

  return (
    <footer className="site-footer">
      <div className="footer-accent" aria-hidden="true" />
      <div className="container footer-grid">
        <div className="footer-about">
          <Logo light />
          <p>
            A free Rwanda-focused educational library for students, teachers and institutions.
            Read, download and share trusted learning resources — no account required.
          </p>
          <div className="footer-contact">
            <a href={`mailto:${settings.contactEmail}`}><Mail size={15} /> {settings.contactEmail}</a>
            <a href={`tel:${settings.phone}`}><Phone size={15} /> {settings.phone}</a>
            <span><MapPin size={15} /> {settings.location}</span>
          </div>
          {socials.length > 0 && (
            <div className="footer-socials" aria-label="Social media links">
              {socials.map(({ label, href, icon: Icon }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}>
                  <Icon size={17} />
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="footer-column">
          <h3>Explore the library</h3>
          <Link to="/tvet-notes">TVET Notes</Link>
          <Link to="/science-notes">Science Notes</Link>
          <Link to="/primary-notes">Primary Notes</Link>
          <Link to="/secondary-notes">Secondary Notes</Link>
          <Link to="/ttc-resources">TTC Resources</Link>
          <Link to="/books">Books</Link>
          <Link to="/notes">All Notes</Link>
        </div>

        <div className="footer-column">
          <h3>Study resources</h3>
          <Link to="/past-papers">Past Papers</Link>
          <Link to="/assessments">Assessments</Link>
          <Link to="/teaching-resources">Teaching Resources</Link>
          <Link to="/announcements">Announcements</Link>
          <Link to="/services">Educational Services</Link>
          <Link to="/past-papers?sort=downloads">Most Downloaded</Link>
          <Link to="/notes?sort=latest">Latest Notes</Link>
        </div>

        <div className="footer-column footer-related">
          <h3>Related content</h3>
          {related.slice(0, 7).map((label) => (
            <Link key={String(label)} to={`/search?q=${encodeURIComponent(String(label).replace(/ (Notes|Resources|Books|Papers)$/i, ''))}`}>
              <ArrowRight size={12} /> {label}
            </Link>
          ))}
        </div>
      </div>

      <div className="container footer-bottom">
        <div className="footer-copyright">
          <span>© 2026 SAMUEL EDUCATION HUB. All Rights Reserved.</span>
          <span>Developed by Nayishimante Samuel.</span>
        </div>
        <div className="footer-legal">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Use</Link>
          <Link to="/about">About</Link>
          <AdminAccess />
        </div>
      </div>
      <div className="footer-mini-links" aria-hidden="true">
        <span><BookOpen size={11} /> Read</span>
        <span><FileText size={11} /> Download</span>
        <span><GraduationCap size={11} /> Learn</span>
        <span><ExternalLink size={11} /> Share</span>
      </div>
    </footer>
  );
}
