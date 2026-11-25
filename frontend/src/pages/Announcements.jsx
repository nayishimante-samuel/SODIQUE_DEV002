import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, CalendarDays, ExternalLink, Megaphone, Search, Share2, Heart, Clock3, Eye
} from 'lucide-react';
import api, { apiErrorMessage } from '../services/api';
import { usePageMeta } from '../hooks/usePageMeta';
import { useWatchTracker } from '../hooks/useWatchTracker';
import { getVisitorKey } from '../utils/visitor';
import { ErrorState, LoadingState } from '../components/States';
import Pagination from '../components/Pagination';
import ShareButtons from '../components/ShareButtons';
import CommentSection from '../components/CommentSection';
import LikeButton from '../components/LikeButton';
import { formatDate, formatNumber, formatWatchTime, truncate } from '../utils/resources';

export function AnnouncementsPage() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState({ items: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState(params.get('q') || '');
  const page = Number(params.get('page') || 1);
  usePageMeta('Announcements', 'Official educational announcements from SAMUEL EDUCATION HUB.');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/public/announcements', {
        params: { q: params.get('q') || undefined, page, limit: 9 }
      });
      setData({ items: response.data.items || [], pagination: response.data.pagination });
    } catch (requestError) {
      setError(apiErrorMessage(requestError, 'Announcements could not be loaded.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.toString()]);

  const search = (event) => {
    event.preventDefault();
    const next = new URLSearchParams(params);
    if (query.trim()) next.set('q', query.trim());
    else next.delete('q');
    next.delete('page');
    setParams(next);
  };

  return (
    <div className="announcements-page">
      <div className="page-hero">
        <div className="container">
          <nav className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>Announcements</span></nav>
          <span className="eyebrow">From the library desk</span>
          <h1>Announcements</h1>
          <p>Important library updates, new resources and educational notices for learners and teachers.</p>
          <form className="inline-page-search" onSubmit={search}>
            <Search size={17} />
            <input type="search" placeholder="Search announcements…" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search announcements" />
            <button type="submit" className="btn btn-primary btn-sm">Search</button>
          </form>
        </div>
      </div>

      <div className="container page-block">
        {error ? <ErrorState message={error} onRetry={load} /> : loading ? <LoadingState /> : data.items.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon"><Megaphone size={27} /></span>
            <h3>No announcements published yet</h3>
            <p>Official updates from SAMUEL EDUCATION HUB will appear here once published by the administrator.</p>
            <Link to="/" className="btn btn-outline btn-sm">Back to the library</Link>
          </div>
        ) : (
          <>
            <div className="announcement-list">
              {data.items.map((announcement) => (
                <article className="announcement-list-card" key={announcement.id}>
                  {announcement.imageUrl ? (
                    <Link to={`/announcements/${announcement.slug || announcement.id}`} className="announcement-list-image">
                      <img src={announcement.imageUrl} alt={announcement.title} loading="lazy" />
                    </Link>
                  ) : (
                    <div className="announcement-list-date">
                      <strong>{new Date(announcement.publishedAt).getDate()}</strong>
                      <span>{new Date(announcement.publishedAt).toLocaleString('en', { month: 'short' })}</span>
                      <small>{new Date(announcement.publishedAt).getFullYear()}</small>
                    </div>
                  )}
                  <div className="announcement-list-body">
                    <div className="resource-card-tags">
                      <span className="type-tag type-announcements"><Megaphone size={12} /> Announcement</span>
                      {announcement.isPinned && <span className="pin-tag">Pinned</span>}
                    </div>
                    <h2><Link to={`/announcements/${announcement.slug || announcement.id}`}>{announcement.title}</Link></h2>
                    <p>{truncate(announcement.excerpt || announcement.content, 240)}</p>
                    <div className="announcement-footer">
                      <span><CalendarDays size={13} /> {formatDate(announcement.publishedAt)}</span>
                      <span className="announcement-stats"><Heart size={12} /> {formatNumber(announcement.likeCount)} <Eye size={12} /> {formatNumber(announcement.viewCount)}</span>
                      <Link to={`/announcements/${announcement.slug || announcement.id}`}>Read announcement <ArrowRight size={13} /></Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <Pagination
              pagination={data.pagination}
              onPageChange={(next) => {
                const nextParams = new URLSearchParams(params);
                nextParams.set('page', String(next));
                setParams(nextParams);
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}

export function AnnouncementDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  usePageMeta(item?.title, item?.excerpt);
  useWatchTracker('announcements', item?.id, Boolean(item));

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/public/announcements/${id}`, {
        params: { visitorKey: getVisitorKey() }
      });
      setItem(response.data.announcements);
    } catch (requestError) {
      setError(apiErrorMessage(requestError, 'This announcement could not be found.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) return <div className="container page-block"><LoadingState label="Opening announcement…" /></div>;
  if (error || !item) return <div className="container page-block"><ErrorState message={error} onRetry={load} /><Link to="/announcements" className="btn btn-outline back-home">All announcements</Link></div>;

  return (
    <div className="announcement-detail-page">
      <div className="container announcement-detail-container">
        <nav className="breadcrumbs">
          <Link to="/">Home</Link><span>/</span><Link to="/announcements">Announcements</Link><span>/</span><span>{item.title}</span>
        </nav>
        <article className="announcement-article">
          <div className="announcement-article-head">
            <span className="type-tag type-announcements"><Megaphone size={12} /> Announcement</span>
            <h1>{item.title}</h1>
            <div className="announcement-article-meta">
              <span><CalendarDays size={14} /> {formatDate(item.publishedAt, { weekday: 'long' })}</span>
              <span><Heart size={14} /> {formatNumber(item.likeCount)} likes</span>
              <span><Clock3 size={14} /> {formatWatchTime(item.watchSeconds)} watch time</span>
              {item.sourceName && <span>Source: {item.sourceName}</span>}
            </div>
            <LikeButton item={{ ...item, resourceType: 'announcements' }} className="detail-like" label />
          </div>
          {item.imageUrl && <img className="announcement-article-image" src={item.imageUrl} alt={item.title} />}
          {item.excerpt && <p className="announcement-excerpt">{item.excerpt}</p>}
          <div className="rich-content" dangerouslySetInnerHTML={{ __html: item.content }} />
          {item.sourceUrl && (
            <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="btn btn-outline source-link">
              <ExternalLink size={15} /> View original source
            </a>
          )}
          <div className="announcement-share">
            <span><Share2 size={15} /> Share this announcement</span>
            <ShareButtons item={item} compact />
          </div>
        </article>
        <CommentSection resourceType="announcements" resourceId={item.id} />
        <Link to="/announcements" className="back-link"><ArrowLeft size={15} /> Back to all announcements</Link>
      </div>
    </div>
  );
}
