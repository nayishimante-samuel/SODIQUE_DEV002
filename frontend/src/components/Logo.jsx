import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';

export default function Logo({ light = false, compact = false, linked = true }) {
  const { settings } = useSite();
  const logoSrc = settings.logoUrl || '/logo.svg';

  const content = (
    <span className={`brand ${light ? 'brand-light' : ''} ${compact ? 'brand-compact' : ''}`}>
      <img src={logoSrc} alt="NesaHub logo" className="brand-mark" width="48" height="48" />
      <span className="brand-copy">
        <strong>{settings.siteName || 'NesaHub'}</strong>
        {!compact && <small>{settings.tagline || 'Your Knowledge, Your Future, Your Success.'}</small>}
        {settings.projectName && settings.projectName.toLowerCase() !== (settings.siteName || 'NesaHub').toLowerCase() && (
          <span className="brand-project">{settings.projectName}</span>
        )}
      </span>
    </span>
  );

  if (!linked) return content;
  return <Link to="/" className="brand-link" aria-label="NesaHub home">{content}</Link>;
}
