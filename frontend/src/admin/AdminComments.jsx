import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check, ExternalLink, EyeOff, Flag, LoaderCircle, MessageSquare,
  Search, Trash2, X
} from 'lucide-react';
import api, { apiErrorMessage } from '../services/api';
import { formatDate, truncate } from '../utils/resources';
import Pagination from '../components/Pagination';

const tabs = [
  { key: '', label: 'All comments' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'HIDDEN', label: 'Hidden' },
  { key: 'reported', label: 'Reported' }
];

function resourceLink(type, id) {
  if (type === 'announcements') return `/announcements/${id}`;
  if (type === 'services') return '/services';
  return `/resource/${type}/${id}`;
}

export default function AdminComments() {
  const [items, setItems] = useState([]);
  const [counts, setCounts] = useState({ pending: 0, approved: 0, hidden: 0 });
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState('');
  const [reported, setReported] = useState(false);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/admin/comments', {
        params: {
          status: status || undefined,
          reported: reported ? 'true' : undefined,
          q: query || undefined,
          page,
          limit: 20
        }
      });
      setItems(response.data.items || []);
      setCounts(response.data.counts || {});
      setPagination(response.data.pagination);
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, reported, query, page]);

  const update = async (item, nextStatus) => {
    setBusy(item.id);
    setNotice('');
    setError('');
    try {
      await api.patch(`/admin/comments/${item.id}`, { status: nextStatus });
      setNotice(nextStatus === 'APPROVED' ? 'Comment approved and published.' : 'Comment hidden from the public library.');
      load();
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setBusy('');
    }
  };

  const remove = async (item) => {
    if (!window.confirm('Delete this comment permanently?')) return;
    setBusy(item.id);
    setNotice('');
    setError('');
    try {
      await api.delete(`/admin/comments/${item.id}`);
      setNotice('Comment deleted.');
      load();
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setBusy('');
    }
  };

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQuery(search.trim());
  };

  const setTab = (key) => {
    setPage(1);
    setNotice('');
    if (key === 'reported') {
      setStatus('');
      setReported(true);
    } else {
      setReported(false);
      setStatus(key);
    }
  };

  return (
    <div className="admin-comments-page">
      <div className="admin-page-intro compact">
        <div>
          <span className="admin-kicker">Community moderation</span>
          <h2>Public comments</h2>
          <p>Only approved comments appear publicly. Review every submission before it is visible.</p>
        </div>
        <Link to="/admin/comment-reports" className="btn btn-outline"><Flag size={15} /> View reports</Link>
      </div>

      <div className="admin-moderation-stats">
        <button type="button" className={status === 'PENDING' && !reported ? 'active pending' : 'pending'} onClick={() => setTab('PENDING')}>
          <span><MessageSquare size={17} /></span><div><strong>{counts.pending || 0}</strong><small>Awaiting approval</small></div>
        </button>
        <button type="button" className={status === 'APPROVED' && !reported ? 'active approved' : 'approved'} onClick={() => setTab('APPROVED')}>
          <span><Check size={17} /></span><div><strong>{counts.approved || 0}</strong><small>Approved</small></div>
        </button>
        <button type="button" className={status === 'HIDDEN' && !reported ? 'active hidden' : 'hidden'} onClick={() => setTab('HIDDEN')}>
          <span><EyeOff size={17} /></span><div><strong>{counts.hidden || 0}</strong><small>Hidden</small></div>
        </button>
      </div>

      <div className="admin-tabs">
        {tabs.map((tab) => {
          const active = tab.key === 'reported' ? reported : (!reported && status === tab.key);
          return <button type="button" key={tab.key} className={active ? 'active' : ''} onClick={() => setTab(tab.key)}>{tab.label}</button>;
        })}
      </div>

      <div className="admin-toolbar">
        <form className="admin-search" onSubmit={submitSearch}>
          <Search size={16} />
          <input type="search" placeholder="Search comments…" value={search} onChange={(event) => setSearch(event.target.value)} />
          <button type="submit">Search</button>
        </form>
        <span className="admin-count">{pagination?.total || 0} comments</span>
      </div>

      {notice && <div className="admin-notice success" role="status">{notice}</div>}
      {error && <div className="admin-notice error" role="alert">{error}</div>}

      <div className="admin-table-card">
        {loading ? <div className="admin-table-loading"><LoaderCircle className="spin" size={22} /> Loading comments…</div> : items.length === 0 ? (
          <div className="admin-empty-panel inline"><span className="admin-empty-icon"><MessageSquare size={24} /></span><h3>No comments to show</h3><p>Comments submitted by visitors will appear here for moderation.</p></div>
        ) : (
          <div className="comment-moderation-list">
            {items.map((item) => (
              <article className="moderation-comment" key={item.id}>
                <div className="moderation-comment-top">
                  <div className="moderation-comment-author">
                    <span className="moderation-avatar">{(item.displayName || 'V').slice(0, 1).toUpperCase()}</span>
                    <div>
                      <strong>{item.displayName || 'Anonymous visitor'}</strong>
                      <span>{formatDate(item.createdAt, { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                  <div className="moderation-comment-badges">
                    <span className={`status-pill ${item.status === 'APPROVED' ? 'published' : item.status === 'PENDING' ? 'pending' : 'draft'}`}>{item.status}</span>
                    {item._count?.reports > 0 && <span className="report-badge"><Flag size={11} /> {item._count.reports} report{item._count.reports > 1 ? 's' : ''}</span>}
                  </div>
                </div>
                <p className="moderation-comment-text">{truncate(item.message, 500)}</p>
                <div className="moderation-comment-meta">
                  <span>On <Link to={resourceLink(item.resourceType, item.resourceId)} target="_blank">{item.resourceType} <ExternalLink size={11} /></Link></span>
                  <span>IP: {item.ipHash ? `${item.ipHash.slice(0, 10)}…` : 'not recorded'}</span>
                </div>
                <div className="moderation-actions">
                  {item.status !== 'APPROVED' && (
                    <button type="button" className="btn btn-success btn-sm" onClick={() => update(item, 'APPROVED')} disabled={busy === item.id}><Check size={14} /> Approve</button>
                  )}
                  {item.status !== 'HIDDEN' && (
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => update(item, 'HIDDEN')} disabled={busy === item.id}><EyeOff size={14} /> Hide</button>
                  )}
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(item)} disabled={busy === item.id}><Trash2 size={14} /> Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
