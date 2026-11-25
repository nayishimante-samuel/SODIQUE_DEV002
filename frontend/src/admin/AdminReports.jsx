import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, AlertTriangle, ArrowRight, BadgeDollarSign, BarChart3,
  BookOpen, Download, Eye, FileStack, FileText, Globe2, LoaderCircle,
  RefreshCw, TrendingUp, Users
} from 'lucide-react';
import api, { apiErrorMessage } from '../services/api';
import { ErrorState, LoadingState } from '../components/States';
import { formatNumber, formatMoney, truncate } from '../utils/resources';

const rangeOptions = [
  { value: 7, label: 'Last 7 days' },
  { value: 30, label: 'Last 30 days' },
  { value: 90, label: 'Last 90 days' },
  { value: 365, label: 'Last 12 months' }
];

const resourceTypes = [
  { value: 'books', label: 'Books' },
  { value: 'notes', label: 'Notes' },
  { value: 'past-papers', label: 'Past papers' },
  { value: 'assessments', label: 'Assessments' },
  { value: 'teaching-resources', label: 'Teaching resources' },
  { value: 'downloads', label: 'Download log' },
  { value: 'comments', label: 'Comments' },
  { value: 'contacts', label: 'Contact messages' }
];

function publicLink(type, id) {
  if (type === 'announcements') return `/announcements/${id}`;
  if (type === 'services') return '/services';
  return `/resource/${type}/${id}`;
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function formatDay(value) {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' }).format(date);
}

function formatMonth(value) {
  if (!value) return '';
  const date = new Date(`${value}-01T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en', { month: 'short', year: '2-digit' }).format(date);
}

function PopularTable({ title, icon: Icon, items, type }) {
  return (
    <section className="admin-panel report-popular-panel">
      <div className="admin-panel-head">
        <div><span className="admin-kicker">Most downloaded</span><h3>{title}</h3></div>
        <Link to={`/admin/content/${type}`}>Manage <ArrowRight size={13} /></Link>
      </div>
      {items?.length ? (
        <div className="report-table-wrap">
          <table className="admin-table report-table">
            <thead>
              <tr><th>Resource</th><th>Section</th><th>Views</th><th>Downloads</th></tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <Link to={publicLink(type, item.id)} target="_blank" className="report-resource-link">
                      <Icon size={13} /> {truncate(item.title, 52)}
                    </Link>
                  </td>
                  <td><span className="table-context">{item.section || 'GENERAL'}</span></td>
                  <td>{formatNumber(item.viewCount)}</td>
                  <td><strong>{formatNumber(item.downloadCount)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="admin-empty-text">No downloads recorded in this period yet.</p>}
    </section>
  );
}

export default function AdminReports() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState('');

  const load = async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const response = await api.get('/admin/reports', { params: { days } });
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
  }, [days]);

  const maxDaily = useMemo(() => {
    if (!data?.daily?.length) return 1;
    return Math.max(1, ...data.daily.map((row) => Math.max(row.visits || 0, row.downloads || 0)));
  }, [data]);

  const maxMonthly = useMemo(() => {
    if (!data?.monthly?.length) return 1;
    return Math.max(1, ...data.monthly.map((row) => Math.max(row.visits || 0, row.downloads || 0)));
  }, [data]);

  const exportCsv = async (type) => {
    setExporting(type);
    setError('');
    try {
      const response = await api.get('/admin/reports/export', {
        params: { type },
        responseType: 'blob'
      });
      const stamp = new Date().toISOString().slice(0, 10);
      downloadBlob(response.data, `nesahub-${type}-${stamp}.csv`);
    } catch (requestError) {
      setError(apiErrorMessage(requestError, 'The CSV export could not be generated.'));
    } finally {
      setExporting('');
    }
  };

  if (loading) return <LoadingState label="Loading traffic and revenue reports…" />;
  if (error && !data) return <ErrorState message={error} onRetry={() => load()} />;

  const traffic = data?.traffic || {};
  const daily = data?.daily || [];
  const monthly = data?.monthly || [];
  const byType = data?.byType || [];
  const topPages = traffic.topPages || [];
  const totalTypeCount = byType.reduce((sum, row) => sum + row.count, 0) || 1;

  return (
    <div className="admin-reports-page">
      <div className="admin-page-intro compact">
        <div>
          <span className="admin-kicker">Traffic, engagement and estimated revenue</span>
          <h2>Reports &amp; analytics</h2>
          <p>Page views, downloads and an estimated advertising value based on the RPM configured in website settings.</p>
        </div>
        <div className="admin-intro-actions">
          <select className="report-range-select" value={days} onChange={(event) => setDays(Number(event.target.value))}>
            {rangeOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => load(true)} disabled={refreshing}>
            <RefreshCw size={14} className={refreshing ? 'spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {error && <div className="admin-notice error" role="alert">{error}</div>}

      <div className="report-stat-grid">
        <article className="report-stat-card blue">
          <span><Eye size={19} /></span>
          <div><strong>{formatNumber(traffic.totalVisits)}</strong><small>Page views ({days} days)</small></div>
        </article>
        <article className="report-stat-card green">
          <span><Download size={19} /></span>
          <div><strong>{formatNumber(traffic.totalDownloads)}</strong><small>Downloads ({days} days)</small></div>
        </article>
        <article className="report-stat-card yellow">
          <span><BadgeDollarSign size={19} /></span>
          <div><strong>{formatMoney(traffic.estimatedRevenue)}</strong><small>Estimated revenue</small></div>
        </article>
        <article className="report-stat-card navy">
          <span><TrendingUp size={19} /></span>
          <div><strong>{formatMoney(traffic.rpm)}</strong><small>RPM per 1,000 views</small></div>
        </article>
      </div>

      <div className="report-revenue-note">
        <AlertTriangle size={17} />
        <p>
          Revenue is an <strong>estimate</strong> calculated from tracked page views and your RPM setting.
          It is not money received. Actual earnings require an approved advertising or monetization account
          such as Google AdSense, and payment depends on that provider.
        </p>
        <Link to="/admin/settings">Configure RPM <ArrowRight size={13} /></Link>
      </div>

      <section className="admin-panel report-chart-panel">
        <div className="admin-panel-head">
          <div><span className="admin-kicker">Daily traffic</span><h3>Visits and downloads</h3></div>
          <div className="report-legend">
            <span><i className="legend-visits" /> Visits</span>
            <span><i className="legend-downloads" /> Downloads</span>
          </div>
        </div>
        {daily.length ? (
          <div className="report-bar-chart" role="img" aria-label="Daily visits and downloads chart">
            {daily.map((row) => (
              <div className="report-bar-group" key={row.date} title={`${formatDay(row.date)} — ${row.visits} visits, ${row.downloads} downloads`}>
                <div className="report-bars">
                  <span className="report-bar visits" style={{ height: `${Math.max(2, (row.visits / maxDaily) * 100)}%` }} />
                  <span className="report-bar downloads" style={{ height: `${Math.max(2, (row.downloads / maxDaily) * 100)}%` }} />
                </div>
                <small>{formatDay(row.date)}</small>
              </div>
            ))}
          </div>
        ) : <p className="admin-empty-text">No traffic has been recorded for this period yet.</p>}
      </section>

      <div className="admin-two-col">
        <section className="admin-panel">
          <div className="admin-panel-head">
            <div><span className="admin-kicker">Monthly trend</span><h3>Last 12 months</h3></div>
          </div>
          {monthly.length ? (
            <div className="report-month-list">
              {monthly.map((row) => (
                <div className="report-month-row" key={row.month}>
                  <span>{formatMonth(row.month)}</span>
                  <div className="report-month-bars">
                    <i className="visits" style={{ width: `${Math.max(1, (row.visits / maxMonthly) * 100)}%` }} />
                    <i className="downloads" style={{ width: `${Math.max(1, (row.downloads / maxMonthly) * 100)}%` }} />
                  </div>
                  <strong>{formatNumber(row.visits)}</strong>
                  <small>{formatMoney(row.revenue)}</small>
                </div>
              ))}
            </div>
          ) : <p className="admin-empty-text">Monthly statistics will appear after the library receives visits.</p>}
        </section>

        <section className="admin-panel">
          <div className="admin-panel-head">
            <div><span className="admin-kicker">Downloads by type</span><h3>What visitors download</h3></div>
          </div>
          {byType.length ? (
            <div className="report-type-list">
              {byType.map((row) => (
                <div className="report-type-row" key={row.type}>
                  <span>{row.type.replace(/-/g, ' ')}</span>
                  <div className="report-type-bar">
                    <i style={{ width: `${Math.max(2, (row.count / totalTypeCount) * 100)}%` }} />
                  </div>
                  <strong>{formatNumber(row.count)}</strong>
                </div>
              ))}
            </div>
          ) : <p className="admin-empty-text">Download statistics will appear here once visitors download resources.</p>}
        </section>
      </div>

      <div className="admin-two-col">
        <section className="admin-panel">
          <div className="admin-panel-head">
            <div><span className="admin-kicker">Most visited</span><h3>Top pages</h3></div>
            <span className="admin-live"><Globe2 size={13} /> {formatNumber(days)} days</span>
          </div>
          {topPages.length ? (
            <div className="report-page-list">
              {topPages.map((row) => (
                <div className="report-page-row" key={row.pagePath}>
                  <span className="report-page-path">{row.pagePath}</span>
                  <span className="report-page-count"><Users size={12} /> {formatNumber(row.count)}</span>
                </div>
              ))}
            </div>
          ) : <p className="admin-empty-text">Page visits will appear here once the public site is used.</p>}
        </section>

        <section className="admin-panel">
          <div className="admin-panel-head">
            <div><span className="admin-kicker">Exports</span><h3>Download CSV reports</h3></div>
          </div>
          <p className="report-export-note">Open in Excel, Google Sheets or any spreadsheet. Exports contain up to 10,000 rows.</p>
          <div className="report-export-grid">
            {resourceTypes.map((item) => (
              <button
                key={item.value}
                type="button"
                className="report-export-btn"
                onClick={() => exportCsv(item.value)}
                disabled={exporting === item.value}
              >
                {exporting === item.value ? <LoaderCircle size={14} className="spin" /> : <FileText size={14} />}
                {item.label}
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="admin-two-col">
        <PopularTable title="Popular books" icon={BookOpen} items={data?.popular?.books} type="books" />
        <PopularTable title="Popular notes" icon={FileText} items={data?.popular?.notes} type="notes" />
      </div>

      <PopularTable title="Popular past papers" icon={FileStack} items={data?.popular?.pastPapers} type="past-papers" />

      <section className="admin-panel report-activity-panel">
        <div className="admin-panel-head">
          <div><span className="admin-kicker">Tracker</span><h3>How analytics are collected</h3></div>
          <Link to="/admin/settings"><BarChart3 size={14} /> Website settings</Link>
        </div>
        <div className="report-how-grid">
          <div><span><Eye size={17} /></span><strong>Page views</strong><p>Every public page visit is recorded with a hashed IP and anonymous browser session. Admin pages are never tracked.</p></div>
          <div><span><Download size={17} /></span><strong>Downloads and likes</strong><p>Download buttons, likes and reading time are stored per resource so you can see what learners value most.</p></div>
          <div><span><Activity size={17} /></span><strong>Privacy first</strong><p>No public account is required and raw IP addresses are not stored. Only hashed values are used for spam and duplicate protection.</p></div>
        </div>
      </section>
    </div>
  );
}
