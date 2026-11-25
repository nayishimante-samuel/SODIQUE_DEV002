import { useState } from 'react';
import {
  BookOpen, FileText, FileStack, ClipboardCheck, Presentation,
  Megaphone, Wrench, Download, Eye, LoaderCircle, Heart, Clock3, MessageSquare
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { resourcePath, resourceMeta, truncate, resourceLabels, formatNumber, formatWatchTime } from '../utils/resources';
import { downloadResource, hasDownload } from '../services/content';
import LikeButton from './LikeButton';

const typeIcons = {
  books: BookOpen,
  notes: FileText,
  'past-papers': FileStack,
  assessments: ClipboardCheck,
  'teaching-resources': Presentation,
  announcements: Megaphone,
  services: Wrench
};

const sectionClasses = {
  TVET: 'cover-tvet',
  SCIENCE: 'cover-science',
  PRIMARY: 'cover-primary',
  SECONDARY: 'cover-secondary',
  TTC: 'cover-ttc',
  GENERAL: 'cover-general'
};

export function ResourceCover({ item, type = 'books', large = false }) {
  const [failed, setFailed] = useState(false);
  const image = item.coverImage || item.imageUrl;
  const Icon = typeIcons[type] || BookOpen;
  const section = item.section || 'GENERAL';

  if (image && !failed) {
    return (
      <div className={`resource-cover ${large ? 'resource-cover-large' : ''}`}>
        <img src={image} alt={item.title} loading="lazy" onError={() => setFailed(true)} />
      </div>
    );
  }

  return (
    <div className={`resource-cover cover-fallback ${sectionClasses[section] || 'cover-general'} ${large ? 'resource-cover-large' : ''}`}>
      <span className="cover-brand">SEH</span>
      <Icon size={large ? 34 : 24} strokeWidth={1.7} />
      <span className="cover-title">{truncate(item.title, 50)}</span>
      <span className="cover-section">{section}</span>
      <span className="cover-stripe" />
    </div>
  );
}

export function ResourceCard({ item, index = 0 }) {
  const [downloading, setDownloading] = useState(false);
  const [notice, setNotice] = useState('');
  const navigate = useNavigate();
  const type = item.resourceType || 'books';
  const path = resourcePath(item);
  const meta = resourceMeta(item);
  const downloadable = hasDownload(item);

  const handleDownload = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!downloadable) {
      navigate(path);
      return;
    }
    setDownloading(true);
    setNotice('');
    try {
      await downloadResource(item);
    } catch (error) {
      setNotice(error.response?.data?.message || 'Download unavailable.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <article className={`resource-card resource-card-${type}`} style={{ '--card-index': index }}>
      <Link to={path} className="resource-cover-link" aria-label={`View ${item.title}`}>
        <ResourceCover item={item} type={type} />
      </Link>
      <div className="resource-card-body">
        <div className="resource-card-tags">
          <span className={`type-tag type-${type}`}>{resourceLabels[type] || 'Resource'}</span>
          {item.section && item.section !== 'GENERAL' && <span className="section-tag">{item.section}</span>}
          <LikeButton item={{ ...item, resourceType: type }} className="card-like" />
        </div>
        <h3><Link to={path}>{item.title}</Link></h3>
        <p className="resource-desc">{truncate(item.description || item.excerpt, 105)}</p>
        <div className="resource-meta-line">
          {meta.slice(0, 3).map((value) => <span key={value}>{value}</span>)}
        </div>
        <div className="resource-stats">
          <span title="Likes"><Heart size={13} /> {formatNumber(item.likeCount)}</span>
          <span title="Downloads"><Download size={13} /> {formatNumber(item.downloadCount)}</span>
          <span title="Total reading/watch time"><Clock3 size={13} /> {formatWatchTime(item.watchSeconds)}</span>
        </div>
        {notice && <p className="card-notice">{notice}</p>}
        <div className="resource-card-actions">
          <Link to={path} className="card-view"><Eye size={14} /> View</Link>
          <Link to={`${path}#comments`} className="card-comment" aria-label={`Comment on ${item.title}`} title="Comments">
            <MessageSquare size={14} /> <span>Comment</span>
          </Link>
          <button
            type="button"
            className="card-download"
            onClick={handleDownload}
            title={downloadable ? 'Download resource' : 'Open to read online'}
            aria-label={downloadable ? `Download ${item.title}` : `Read ${item.title} online`}
          >
            {downloading ? <LoaderCircle size={14} className="spin" /> : <Download size={14} />}
            <span>{downloadable ? 'Download' : 'Read'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
