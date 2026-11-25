import { useEffect, useState } from 'react';
import { Flag, MessageSquare, Send, ShieldCheck } from 'lucide-react';
import api, { apiErrorMessage } from '../services/api';
import { formatDate } from '../utils/resources';
import { LoadingState } from './States';

export default function CommentSection({ resourceType, resourceId }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ displayName: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [reporting, setReporting] = useState(null);
  const [reason, setReason] = useState('');
  const [reportMessage, setReportMessage] = useState('');

  const loadComments = async () => {
    setLoading(true);
    try {
      const response = await api.get('/public/comments', { params: { resourceType, resourceId } });
      setComments(response.data.comments || []);
    } catch {
      setComments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (resourceType && resourceId) loadComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resourceType, resourceId]);

  const submitComment = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      const response = await api.post('/public/comments', {
        resourceType,
        resourceId,
        displayName: form.displayName,
        message: form.message
      });
      setForm({ displayName: '', message: '' });
      setMessage(response.data.message || 'Your comment was submitted for moderation.');
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  const submitReport = async (commentId) => {
    setError('');
    setReportMessage('');
    try {
      const response = await api.post(`/public/comments/${commentId}/report`, { reason });
      setReportMessage(response.data.message || 'Report submitted.');
      setReporting(null);
      setReason('');
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    }
  };

  return (
    <section className="comments-section" id="comments" aria-labelledby="comments-title">
      <div className="comments-heading">
        <div>
          <span className="eyebrow">Discussion</span>
          <h2 id="comments-title">Comments <span>({comments.length})</span></h2>
        </div>
        <span className="moderation-note"><ShieldCheck size={14} /> Comments are moderated</span>
      </div>

      <form className="comment-form" onSubmit={submitComment}>
        <div className="comment-form-row">
          <label>
            <span>Display name <em>(optional)</em></span>
            <input
              type="text"
              maxLength={60}
              placeholder="e.g. Student from Kigali"
              value={form.displayName}
              onChange={(event) => setForm((current) => ({ ...current, displayName: event.target.value }))}
            />
          </label>
        </div>
        <label>
          <span>Your comment</span>
          <textarea
            rows={4}
            minLength={3}
            maxLength={1500}
            required
            placeholder="Share a helpful question, correction or study tip…"
            value={form.message}
            onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
          />
        </label>
        <div className="comment-form-actions">
          <p>No account needed. Your comment appears after the administrator approves it.</p>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <Send size={15} /> {submitting ? 'Sending…' : 'Submit comment'}
          </button>
        </div>
        {message && <p className="form-success" role="status">{message}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
      </form>

      {loading ? <LoadingState inline label="Loading comments…" /> : comments.length === 0 ? (
        <div className="comments-empty">
          <MessageSquare size={22} />
          <p>No approved comments yet. Be the first to start a useful discussion.</p>
        </div>
      ) : (
        <div className="comment-list">
          {comments.map((comment) => (
            <article className="comment" key={comment.id}>
              <div className="comment-avatar">{(comment.displayName || 'Visitor').slice(0, 1).toUpperCase()}</div>
              <div className="comment-content">
                <div className="comment-meta">
                  <strong>{comment.displayName || 'Library visitor'}</strong>
                  <span>{formatDate(comment.createdAt)}</span>
                </div>
                <p>{comment.message}</p>
                <button type="button" className="report-link" onClick={() => setReporting(reporting === comment.id ? null : comment.id)}>
                  <Flag size={12} /> Report
                </button>
                {reporting === comment.id && (
                  <div className="report-box">
                    <input
                      type="text"
                      maxLength={500}
                      placeholder="Why is this comment inappropriate?"
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                    />
                    <button type="button" className="btn btn-danger btn-xs" onClick={() => submitReport(comment.id)} disabled={reason.trim().length < 5}>
                      Send report
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
      {reportMessage && <p className="form-success">{reportMessage}</p>}
    </section>
  );
}
