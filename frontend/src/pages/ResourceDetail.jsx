import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, BookOpen, CalendarDays, Download, ExternalLink, FileCheck2,
  FileText, GraduationCap, Layers3, LoaderCircle, Share2, Tag, UserRound, Heart, Clock3
} from 'lucide-react';
import api, { apiErrorMessage } from '../services/api';
import { downloadResource } from '../services/content';
import { usePageMeta } from '../hooks/usePageMeta';
import { useWatchTracker } from '../hooks/useWatchTracker';
import { getVisitorKey } from '../utils/visitor';
import { ResourceCover } from '../components/ResourceCard';
import { ResourceGrid } from '../components/ResourceGrid';
import { ErrorState, LoadingState } from '../components/States';
import ShareButtons from '../components/ShareButtons';
import CommentSection from '../components/CommentSection';
import LikeButton from '../components/LikeButton';
import { formatDate, formatNumber, formatWatchTime, resourceTypeLabels, sectionLabels } from '../utils/resources';

const allowedTypes = ['books', 'notes', 'past-papers', 'assessments', 'teaching-resources'];

function DetailRow({ icon: Icon, label, value }) {
  if (!value) return null;
  return (
    <div className="detail-row">
      <span className="detail-icon"><Icon size={15} /></span>
      <div><span>{label}</span><strong>{value}</strong></div>
    </div>
  );
}

export default function ResourceDetail() {
  const { type, id } = useParams();
  const [item, setItem] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(false);
  const [downloading, setDownloading] = useState('');
  const [notice, setNotice] = useState('');

  const valid = allowedTypes.includes(type);
  usePageMeta(item?.title, item?.description);
  useWatchTracker(type, item?.id, Boolean(item));

  const load = async () => {
    if (!valid) {
      setError('This resource type is not available.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/public/${type}/${id}`, {
        params: { visitorKey: getVisitorKey() }
      });
      const resource = response.data[type];
      setItem(resource);
      try {
        const relatedResponse = await api.get(`/public/${type}/${resource.id}/related`);
        setRelated(relatedResponse.data.items || []);
      } catch {
        setRelated([]);
      }
    } catch (requestError) {
      setError(apiErrorMessage(requestError, 'This resource could not be found.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    setPreview(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, id]);

  if (loading) return <div className="container page-block"><LoadingState label="Opening resource…" /></div>;
  if (error || !item) return <div className="container page-block"><ErrorState message={error} onRetry={load} /><Link to="/" className="btn btn-outline back-home">Back to the library</Link></div>;

  const fileUrl = item.fileUrl || item.paperFileUrl;
  const guideUrl = item.markingGuideUrl;
  const typeLabel = resourceTypeLabels[type] || 'Resource';
  const section = item.section && item.section !== 'GENERAL' ? item.section : null;

  const handleDownload = async (format = 'file') => {
    setNotice('');
    setDownloading(format);
    try {
      await downloadResource(item, format);
    } catch (requestError) {
      setNotice(apiErrorMessage(requestError, 'This file could not be downloaded.'));
    } finally {
      setDownloading('');
    }
  };

  return (
    <div className="resource-detail-page">
      <div className="container">
        <nav className="breadcrumbs detail-breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span>/</span>
          <Link to={`/${type}`}>{typeLabel}</Link><span>/</span>
          <span>{item.title}</span>
        </nav>

        <div className="detail-grid">
          <article className="resource-main">
            <header className="resource-hero">
              <div className="resource-hero-cover">
                <ResourceCover item={item} type={type} large />
              </div>
              <div className="resource-hero-copy">
                <div className="resource-card-tags">
                  <span className={`type-tag type-${type}`}>{typeLabel}</span>
                  {section && <span className="section-tag">{section}</span>}
                  {item.type && <span className="section-tag">{item.type}</span>}
                  {item.examType && <span className="section-tag">{item.examType}</span>}
                </div>
                <h1>{item.title}</h1>
                <p className="resource-lead">{item.description || item.excerpt}</p>
                <div className="detail-quick-meta">
                  {item.author && <span><UserRound size={14} /> {item.author}</span>}
                  {(item.academicYear || item.year || item.publishedYear) && <span><CalendarDays size={14} /> {item.academicYear || item.year || item.publishedYear}</span>}
                  {item.subject?.name && <span><Tag size={14} /> {item.subject.name}</span>}
                  <span><Heart size={14} /> {formatNumber(item.likeCount)} likes</span>
                  <span><Download size={14} /> {formatNumber(item.downloadCount)} downloads</span>
                  <span><Clock3 size={14} /> {formatWatchTime(item.watchSeconds)} watch time</span>
                </div>
                <div className="detail-actions">
                  <LikeButton item={{ ...item, resourceType: type }} className="detail-like" label />
                  {fileUrl && (
                    <button type="button" className="btn btn-primary" onClick={() => handleDownload('file')} disabled={downloading === 'file'}>
                      {downloading === 'file' ? <LoaderCircle size={16} className="spin" /> : <Download size={16} />}
                      Download resource
                    </button>
                  )}
                  {fileUrl && (
                    <button type="button" className="btn btn-outline" onClick={() => setPreview((value) => !value)}>
                      <FileText size={16} /> {preview ? 'Close preview' : 'Open PDF preview'}
                    </button>
                  )}
                  {!fileUrl && item.content && (
                    <a href="#resource-content" className="btn btn-primary"><BookOpen size={16} /> Read online</a>
                  )}
                  {guideUrl && (
                    <button type="button" className="btn btn-guide" onClick={() => handleDownload('markingGuide')} disabled={downloading === 'markingGuide'}>
                      {downloading === 'markingGuide' ? <LoaderCircle size={16} className="spin" /> : <FileCheck2 size={16} />}
                      Marking guide
                    </button>
                  )}
                </div>
                {notice && <p className="form-error inline-notice">{notice}</p>}
                <div className="detail-share">
                  <ShareButtons item={item} />
                </div>
              </div>
            </header>

            {preview && fileUrl && (
              <section className="pdf-preview-card">
                <div className="pdf-preview-head">
                  <span><FileText size={16} /> Document preview</span>
                  <a href={fileUrl} target="_blank" rel="noreferrer">Open in new tab <ExternalLink size={13} /></a>
                </div>
                <iframe title={`Preview of ${item.title}`} src={`${fileUrl}#view=FitH`} loading="lazy" />
              </section>
            )}

            {item.content && (
              <section className="resource-content" id="resource-content">
                <div className="content-heading">
                  <span className="eyebrow">Read online</span>
                  <h2>About this resource</h2>
                </div>
                <div className="rich-content" dangerouslySetInnerHTML={{ __html: item.content }} />
              </section>
            )}

            <CommentSection resourceType={type} resourceId={item.id} />
          </article>

          <aside className="resource-sidebar">
            <div className="detail-info-card">
              <h2>Resource details</h2>
              <DetailRow icon={Layers3} label="Category" value={item.category?.name || typeLabel} />
              <DetailRow icon={GraduationCap} label="Education section" value={sectionLabels[item.section] || section} />
              <DetailRow icon={GraduationCap} label="Level" value={item.educationLevel?.name} />
              <DetailRow icon={BookOpen} label="Class / qualification" value={item.class?.name} />
              <DetailRow icon={Tag} label="Subject" value={item.subject?.name} />
              <DetailRow icon={Tag} label="Trade" value={item.trade?.name} />
              <DetailRow icon={Layers3} label="Course" value={item.course?.name} />
              <DetailRow icon={CalendarDays} label="Year" value={item.academicYear || item.year || item.publishedYear} />
              <DetailRow icon={FileText} label="Pages" value={item.pages ? `${item.pages} pages` : null} />
              <DetailRow icon={Heart} label="Likes" value={formatNumber(item.likeCount)} />
              <DetailRow icon={Clock3} label="Watch time" value={formatWatchTime(item.watchSeconds)} />
              <DetailRow icon={Download} label="Downloads" value={formatNumber(item.downloadCount)} />
              <DetailRow icon={CalendarDays} label="Published" value={formatDate(item.createdAt)} />
            </div>

            <div className="detail-free-card">
              <span><Share2 size={18} /></span>
              <h3>Free to read and share</h3>
              <p>Every resource is available to the public without an account. Share this page with a classmate or teacher.</p>
              <ShareButtons item={item} compact />
            </div>

            <div className="detail-back-card">
              <Link to={`/${type}`}><ArrowLeft size={15} /> Back to {typeLabel.toLowerCase()}</Link>
              <Link to="/search">Search the whole library</Link>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="related-resources">
            <div className="section-heading">
              <div><span className="eyebrow">Continue learning</span><h2>Related resources</h2></div>
            </div>
            <ResourceGrid items={related} />
          </section>
        )}
      </div>
    </div>
  );
}
