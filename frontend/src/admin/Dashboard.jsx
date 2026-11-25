import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, BarChart3, BadgeDollarSign, BookOpen, ClipboardCheck, Download,
  Eye, FileStack, FileText, GraduationCap, Mail, Megaphone, MessageSquare, Plus,
  RefreshCw, Settings, Sparkles, TrendingUp, Users, Wrench, Activity
} from 'lucide-react';
import api, { apiErrorMessage } from '../services/api';
import { formatDate, formatNumber, formatMoney, truncate } from '../utils/resources';
import { ErrorState, LoadingState } from '../components/States';

const statCards = [
  { key: 'books', label: 'Total books', icon: BookOpen, tone: 'blue', to: '/admin/content/books' },
  { key: 'notes', label: 'Total notes', icon: FileText, tone: 'green', to: '/admin/content/notes' },
  { key: 'pastPapers', label: 'Past papers', icon: FileStack, tone: 'yellow', to: '/admin/content/past-papers' },
  { key: 'assessments', label: 'Assessments', icon: ClipboardCheck, tone: 'navy', to: '/admin/content/assessments' },
  { key: 'tvetResources', label: 'TVET resources', icon: Wrench, tone: 'blue', to: '/admin/content/trades' },
  { key: 'ttcResources', label: 'TTC resources', icon: GraduationCap, tone: 'green', to: '/admin/content/ttc-programs' },
  { key: 'downloads', label: 'Tracked downloads', icon: Download, tone: 'yellow', to: '/admin/reports' },
  { key: 'comments', label: 'Comments', icon: MessageSquare, tone: 'navy', to: '/admin/comments' }
];

const actionLabels = {
  LOGIN: 'signed in',
  LOGOUT: 'signed out',
  CREATE: 'created',
  UPDATE: 'updated',
  DELETE: 'deleted',
  PASSWORD_CHANGED: 'changed the administrator password',
  APPROVE_COMMENT: 'approved a comment',
  HIDE_COMMENT: 'hid a comment',
  DELETE_COMMENT: 'deleted a comment',
  UPDATE_SETTINGS: 'updated website settings',
  UPDATE_LOGO: 'updated the website logo',
  UPDATE_MESSAGE: 'updated a contact message',
  DELETE_MESSAGE: 'deleted a contact message',
  RESOLVE_COMMENT_REPORT: 'resolved a comment report'
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const response = await api.get('/admin/dashboard/stats');
      setData(response.data);
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <LoadingState label="Loading dashboard overview…" />;
  if (error) return <ErrorState message={error} onRetry={() => load()} />;

  const stats = data.stats;

  return (
    <div className="admin-dashboard">
      <div className="admin-page-intro">
        <div>
          <span className="admin-kicker">Welcome back</span>
          <h2>Everything in one place.</h2>
          <p>Publish learning materials, moderate comments and keep the library useful for Rwanda&apos;s learners.</p>
        </div>
        <div className="admin-intro-actions">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => load(true)} disabled={refreshing}>
            <RefreshCw size={14} className={refreshing ? 'spin' : ''} /> Refresh
          </button>
          <Link to="/admin/content/books" className="btn btn-primary btn-sm"><Plus size={14} /> Add resource</Link>
        </div>
      </div>

      <div className="admin-stat-grid">
        {statCards.map(({ key, label, icon: Icon, tone, to }) => (
          <Link to={to} className={`admin-stat-card tone-${tone}`} key={key}>
            <span className="admin-stat-icon"><Icon size={19} /></span>
            <div><strong>{formatNumber(stats[key])}</strong><span>{label}</span></div>
            <ArrowRight size={14} className="admin-stat-arrow" />
          </Link>
        ))}
      </div>

      <div className="admin-traffic-grid">
        <Link to="/admin/reports" className="admin-traffic-card visits">
          <span className="admin-traffic-icon"><Eye size={20} /></span>
          <div>
            <strong>{formatNumber(stats.visits30)}</strong>
            <small>Page views · last 30 days</small>
          </div>
          <ArrowRight size={15} />
        </Link>
        <Link to="/admin/reports" className="admin-traffic-card visitors">
          <span className="admin-traffic-icon"><Users size={20} /></span>
          <div>
            <strong>{formatNumber(stats.uniqueVisitors30)}</strong>
            <small>Unique visitors · last 30 days</small>
          </div>
          <ArrowRight size={15} />
        </Link>
        <Link to="/admin/reports" className="admin-traffic-card revenue">
          <span className="admin-traffic-icon"><BadgeDollarSign size={20} /></span>
          <div>
            <strong>{formatMoney(stats.estimatedMonthlyRevenue)}</strong>
            <small>Estimated monthly revenue</small>
          </div>
          <ArrowRight size={15} />
        </Link>
        <Link to="/admin/settings" className="admin-traffic-card rpm">
          <span className="admin-traffic-icon"><TrendingUp size={20} /></span>
          <div>
            <strong>{formatMoney(stats.adRpm)}</strong>
            <small>RPM per 1,000 views · settings</small>
          </div>
          <ArrowRight size={15} />
        </Link>
      </div>
      <p className="admin-revenue-disclaimer">
        Revenue is an estimate based on tracked page views and your configured RPM. It is not an actual payout.
        <Link to="/admin/reports">See the analytics report</Link>
      </p>

      <div className="admin-alert-grid">
        <Link to="/admin/comments" className="admin-alert-card yellow">
          <span><MessageSquare size={19} /></span>
          <div><strong>{formatNumber(stats.pendingComments)}</strong><p>Comments waiting for moderation</p></div>
          <ArrowRight size={16} />
        </Link>
        <Link to="/admin/messages" className="admin-alert-card blue">
          <span><Mail size={19} /></span>
          <div><strong>{formatNumber(stats.newMessages)}</strong><p>New contact messages</p></div>
          <ArrowRight size={16} />
        </Link>
        <Link to="/admin/content/announcements" className="admin-alert-card green">
          <span><Megaphone size={19} /></span>
          <div><strong>{formatNumber(stats.publishedAnnouncements)}</strong><p>Published announcements</p></div>
          <ArrowRight size={16} />
        </Link>
      </div>

      <div className="admin-two-col">
        <section className="admin-panel">
          <div className="admin-panel-head">
            <div><span className="admin-kicker">Activity</span><h3>Recent administrator activity</h3></div>
            <Link to="/admin/reports">View reports</Link>
          </div>
          {data.recentActivity.length ? (
            <div className="activity-list">
              {data.recentActivity.map((entry) => (
                <div className="activity-item" key={entry.id}>
                  <span className="activity-dot" />
                  <div>
                    <p>
                      <strong>{entry.admin?.name || 'Administrator'}</strong>{' '}
                      {actionLabels[entry.action] || entry.action.toLowerCase()}{' '}
                      {entry.entityType && <em>{entry.entityType}</em>}
                    </p>
                    <span>{formatDate(entry.createdAt, { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="admin-empty-text">Administrator activity will appear here.</p>}
        </section>

        <section className="admin-panel">
          <div className="admin-panel-head">
            <div><span className="admin-kicker">Popular</span><h3>Most downloaded resources</h3></div>
            <Link to="/admin/reports"><BarChart3 size={14} /> Full report</Link>
          </div>
          <div className="popular-tabs">
            <div>
              <span className="admin-mini-heading"><BookOpen size={13} /> Books</span>
              {data.popular.books.length ? data.popular.books.slice(0, 3).map((item) => (
                <div className="popular-row" key={item.id}><span>{truncate(item.title, 38)}</span><strong>{formatNumber(item.downloadCount)}</strong></div>
              )) : <p className="admin-empty-text">No book downloads yet.</p>}
            </div>
            <div>
              <span className="admin-mini-heading"><FileText size={13} /> Notes</span>
              {data.popular.notes.length ? data.popular.notes.slice(0, 3).map((item) => (
                <div className="popular-row" key={item.id}><span>{truncate(item.title, 38)}</span><strong>{formatNumber(item.downloadCount)}</strong></div>
              )) : <p className="admin-empty-text">No note downloads yet.</p>}
            </div>
            <div>
              <span className="admin-mini-heading"><FileStack size={13} /> Past papers</span>
              {data.popular.pastPapers.length ? data.popular.pastPapers.slice(0, 3).map((item) => (
                <div className="popular-row" key={item.id}><span>{truncate(item.title, 38)}</span><strong>{formatNumber(item.downloadCount)}</strong></div>
              )) : <p className="admin-empty-text">No paper downloads yet.</p>}
            </div>
          </div>
        </section>
      </div>

      <div className="admin-two-col">
        <section className="admin-panel">
          <div className="admin-panel-head">
            <div><span className="admin-kicker">Recently added</span><h3>Latest resources</h3></div>
          </div>
          <div className="recent-resource-list">
            {[...data.recent.books, ...data.recent.notes, ...data.recent.pastPapers]
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .slice(0, 6)
              .map((item) => (
                <div className="recent-resource-row" key={item.id}>
                  <span className="recent-resource-icon"><BookOpen size={15} /></span>
                  <div><strong>{truncate(item.title, 55)}</strong><span>{formatDate(item.createdAt)}</span></div>
                  <span className={`status-pill ${item.isPublished ? 'published' : 'draft'}`}>{item.isPublished ? 'Published' : 'Draft'}</span>
                </div>
              ))}
          </div>
        </section>

        <section className="admin-panel admin-quick-panel">
          <div className="admin-panel-head">
            <div><span className="admin-kicker">Shortcuts</span><h3>Quick actions</h3></div>
          </div>
          <div className="quick-action-grid">
            <Link to="/admin/content/notes"><Plus size={16} /><span>Add notes</span></Link>
            <Link to="/admin/content/past-papers"><Plus size={16} /><span>Add past paper</span></Link>
            <Link to="/admin/content/announcements"><Plus size={16} /><span>New announcement</span></Link>
            <Link to="/admin/content/trades"><Plus size={16} /><span>Add trade</span></Link>
            <Link to="/admin/comments"><MessageSquare size={16} /><span>Moderate comments</span></Link>
            <Link to="/admin/settings"><Settings size={16} /><span>Website settings</span></Link>
          </div>
          <div className="admin-tip-box">
            <Sparkles size={18} />
            <div><strong>Keep the library current</strong><p>Publish new resources regularly and remove outdated announcements to help learners find accurate material.</p></div>
          </div>
        </section>
      </div>
    </div>
  );
}
