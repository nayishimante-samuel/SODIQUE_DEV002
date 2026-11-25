import { useEffect, useState } from 'react';
import { Archive, Check, ChevronDown, ChevronUp, LoaderCircle, Mail, Search, Trash2 } from 'lucide-react';
import api, { apiErrorMessage } from '../services/api';
import { formatDate } from '../utils/resources';
import Pagination from '../components/Pagination';

const tabs = [
  { key: '', label: 'All messages' },
  { key: 'NEW', label: 'Unread' },
  { key: 'READ', label: 'Read' },
  { key: 'ARCHIVED', label: 'Archived' }
];

export default function AdminMessages() {
  const [items, setItems] = useState([]);
  const [counts, setCounts] = useState({});
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/contact-messages', {
        params: { status: status || undefined, q: query || undefined, page, limit: 15 }
      });
      setItems(response.data.items || []);
      setCounts(response.data.counts || {});
      setPagination(response.data.pagination);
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
  }, [status, query, page]);

  const updateStatus = async (item, nextStatus) => {
    setBusy(item.id);
    setNotice('');
    try {
      await api.patch(`/admin/contact-messages/${item.id}`, { status: nextStatus });
      setNotice(`Message marked as ${nextStatus.toLowerCase()}.`);
      load();
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setBusy('');
    }
  };

  const remove = async (item) => {
    if (!window.confirm('Delete this contact message permanently?')) return;
    setBusy(item.id);
    setNotice('');
    try {
      await api.delete(`/admin/contact-messages/${item.id}`);
      setNotice('Message deleted.');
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

  return (
    <div className="admin-messages-page">
      <div className="admin-page-intro compact">
        <div>
          <span className="admin-kicker">Public contact form</span>
          <h2>Contact messages</h2>
          <p>Read messages from students, teachers and visitors. Mark them read, archive them or remove spam.</p>
        </div>
        <span className="admin-header-count"><Mail size={16} /> {counts.new || 0} unread</span>
      </div>

      <div className="admin-tabs">
        {tabs.map((tab) => <button type="button" key={tab.key} className={status === tab.key ? 'active' : ''} onClick={() => { setStatus(tab.key); setPage(1); }}>{tab.label}</button>)}
      </div>

      <div className="admin-toolbar">
        <form className="admin-search" onSubmit={submitSearch}>
          <Search size={16} />
          <input type="search" placeholder="Search by name, email or subject…" value={search} onChange={(event) => setSearch(event.target.value)} />
          <button type="submit">Search</button>
        </form>
        <span className="admin-count">{pagination?.total || 0} messages</span>
      </div>

      {notice && <div className="admin-notice success" role="status">{notice}</div>}
      {error && <div className="admin-notice error" role="alert">{error}</div>}

      {loading ? <div className="admin-table-loading"><LoaderCircle className="spin" size={22} /> Loading messages…</div> : items.length === 0 ? (
        <div className="admin-empty-panel"><span className="admin-empty-icon"><Mail size={24} /></span><h3>No messages</h3><p>Messages submitted through the public contact form will appear here.</p></div>
      ) : (
        <div className="message-list">
          {items.map((item) => {
            const open = openId === item.id;
            return (
              <article className={`message-card ${item.status === 'NEW' ? 'unread' : ''}`} key={item.id}>
                <button type="button" className="message-summary" onClick={() => setOpenId(open ? '' : item.id)}>
                  <span className={`message-status-dot ${item.status.toLowerCase()}`} />
                  <span className="message-sender">
                    <strong>{item.name}</strong>
                    <small>{item.email}</small>
                  </span>
                  <span className="message-subject">{item.subject}</span>
                  <span className="message-date">{formatDate(item.createdAt)}</span>
                  <span className={`status-pill ${item.status === 'NEW' ? 'pending' : item.status === 'READ' ? 'published' : 'draft'}`}>{item.status}</span>
                  {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {open && (
                  <div className="message-detail">
                    <div className="message-detail-meta">
                      <span><strong>From:</strong> {item.name} &lt;{item.email}&gt;</span>
                      {item.phone && <span><strong>Phone:</strong> {item.phone}</span>}
                      <span><strong>Received:</strong> {formatDate(item.createdAt, { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p>{item.message}</p>
                    <div className="message-actions">
                      <a href={`mailto:${item.email}?subject=${encodeURIComponent(`Re: ${item.subject}`)}`} className="btn btn-primary btn-sm"><Mail size={14} /> Reply by email</a>
                      {item.status !== 'READ' && <button type="button" className="btn btn-outline btn-sm" onClick={() => updateStatus(item, 'READ')} disabled={busy === item.id}><Check size={14} /> Mark read</button>}
                      {item.status !== 'ARCHIVED' && <button type="button" className="btn btn-outline btn-sm" onClick={() => updateStatus(item, 'ARCHIVED')} disabled={busy === item.id}><Archive size={14} /> Archive</button>}
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(item)} disabled={busy === item.id}><Trash2 size={14} /> Delete</button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
