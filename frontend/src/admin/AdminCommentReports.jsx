import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Flag, LoaderCircle, RotateCcw } from 'lucide-react';
import api, { apiErrorMessage } from '../services/api';
import { formatDate } from '../utils/resources';

export default function AdminCommentReports() {
  const [items, setItems] = useState([]);
  const [resolved, setResolved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/admin/comment-reports', { params: { resolved } });
      setItems(response.data.items || []);
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolved]);

  const resolve = async (item) => {
    setBusy(item.id);
    setNotice('');
    try {
      await api.patch(`/admin/comment-reports/${item.id}`, { resolved: !item.resolved });
      setNotice(item.resolved ? 'Report reopened.' : 'Report marked as resolved.');
      load();
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setBusy('');
    }
  };

  const hideComment = async (commentId) => {
    setBusy(commentId);
    setNotice('');
    try {
      await api.patch(`/admin/comments/${commentId}`, { status: 'HIDDEN' });
      setNotice('Reported comment hidden from the public library.');
      load();
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setBusy('');
    }
  };

  const linkFor = (type, id) => type === 'announcements' ? `/announcements/${id}` : `/resource/${type}/${id}`;

  return (
    <div className="admin-reports-page">
      <div className="admin-page-intro compact">
        <div>
          <span className="admin-kicker">Visitor safety</span>
          <h2>Reported comments</h2>
          <p>Review reports submitted by library visitors and take action on inappropriate comments.</p>
        </div>
        <Link to="/admin/comments" className="btn btn-outline"><Flag size={15} /> Back to comments</Link>
      </div>

      <div className="admin-tabs">
        <button type="button" className={!resolved ? 'active' : ''} onClick={() => setResolved(false)}>Open reports</button>
        <button type="button" className={resolved ? 'active' : ''} onClick={() => setResolved(true)}>Resolved reports</button>
      </div>

      {notice && <div className="admin-notice success" role="status">{notice}</div>}
      {error && <div className="admin-notice error" role="alert">{error}</div>}

      {loading ? <div className="admin-table-loading"><LoaderCircle className="spin" size={22} /> Loading reports…</div> : items.length === 0 ? (
        <div className="admin-empty-panel">
          <span className="admin-empty-icon"><Flag size={24} /></span>
          <h3>{resolved ? 'No resolved reports' : 'No open reports'}</h3>
          <p>{resolved ? 'Resolved reports will be kept here for reference.' : 'Visitors have not reported any comments. Keep an eye on the moderation queue.'}</p>
          <Link to="/admin/comments" className="btn btn-primary btn-sm">Moderate comments</Link>
        </div>
      ) : (
        <div className="reported-list">
          {items.map((report) => (
            <article className="reported-card" key={report.id}>
              <div className="reported-head">
                <span className="report-badge"><Flag size={12} /> Comment report</span>
                <span className="table-date">{formatDate(report.createdAt)}</span>
              </div>
              <div className="reported-reason">
                <strong>Reason</strong>
                <p>{report.reason}</p>
              </div>
              <div className="reported-comment">
                <span className="admin-mini-heading">Reported comment</span>
                <p>{report.comment?.message || 'Comment no longer exists.'}</p>
                <div>
                  <span>By {report.comment?.displayName || 'Anonymous visitor'}</span>
                  {report.comment && (
                    <Link to={linkFor(report.comment.resourceType, report.comment.resourceId)} target="_blank">
                      View resource
                    </Link>
                  )}
                </div>
              </div>
              <div className="reported-actions">
                {report.comment && report.comment.status !== 'HIDDEN' && (
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => hideComment(report.comment.id)} disabled={busy === report.comment.id}>
                    Hide comment
                  </button>
                )}
                <button type="button" className="btn btn-success btn-sm" onClick={() => resolve(report)} disabled={busy === report.id}>
                  {report.resolved ? <RotateCcw size={14} /> : <Check size={14} />}
                  {report.resolved ? 'Reopen report' : 'Mark resolved'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
