import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';

export default function Logo({ light = false, compact = false, linked = true }) {
  const { settings } = useSite();
  const logoSrc = settings.logoUrl || '/logo.svg';

  const content = (
    <span className={`brand ${light ? 'brand-light' : ''} ${compact ? 'brand-compact' : ''}`}>
      <img src={logoSrc} alt="Samuel Education Hub logo" className="brand-mark" width="48" height="48" />
      <span className="brand-copy">
        <strong>{settings.siteName || 'SAMUEL EDUCATION HUB'}</strong>
        {!compact && <small>{settings.tagline || 'Your Knowledge, Your Future, Your Success.'}</small>}
        <span className="brand-project">{settings.projectName || 'NesaHub'}</span>
      </span>
    </span>
  );

  if (!linked) return content;
  return <Link to="/" className="brand-link" aria-label="Samuel Education Hub home">{content}</Link>;
}
