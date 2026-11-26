import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, BadgeDollarSign, BarChart3, BookOpen, CalendarDays, CheckCircle2,
  ChevronDown, ClipboardCheck, Download, Eye, FileDown, FileStack, FileText,
  Globe2, GraduationCap, Heart, Megaphone, MessageSquare, Pencil, PlayCircle,
  Plus, ShieldCheck, Sparkles, Timer, Trash2, TrendingUp, UploadCloud, Users,
  Wrench
} from 'lucide-react';

const statCards = [
  { label: 'Total Books', value: '1,250', icon: BookOpen, tone: 'blue', delta: '+8.2%', to: '/admin/manage/books' },
  { label: 'Total Notes', value: '820', icon: FileText, tone: 'green', delta: '+6.4%', to: '/admin/manage/notes' },
  { label: 'Past Papers', value: '450', icon: FileStack, tone: 'yellow', delta: '+4.8%', to: '/admin/manage/past-papers' },
  { label: 'Announcements', value: '120', icon: Megaphone, tone: 'sky', delta: '+3.1%', to: '/admin/manage/announcements' },
  { label: 'Total Likes', value: '8.5K', icon: Heart, tone: 'pink', delta: '+11.6%', to: '/admin/manage/likes-analytics' },
  { label: 'Total Comments', value: '2.1K', icon: MessageSquare, tone: 'purple', delta: '+9.4%', to: '/admin/manage/comments' },
  { label: 'Total Downloads', value: '45K', icon: Download, tone: 'orange', delta: '+14.2%', to: '/admin/manage/download-analytics' },
  { label: 'Total Views', value: '320K', icon: Eye, tone: 'navy', delta: '+18.8%', to: '/admin/manage/visitor-analytics' }
];

const recentUploads = [
  ['Mathematics S1–S6', 'Book', '12 Nov 2026', 'Published'],
  ['Physics Notes', 'Note', '08 Nov 2026', 'Published'],
  ['TVET Networking', 'TVET', '02 Nov 2026', 'Draft'],
  ['Chemistry Book', 'Book', '28 Oct 2026', 'Published'],
  ['Past Paper 2025', 'Paper', '21 Oct 2026', 'Published']
];

const topResources = [
  { title: 'Mathematics S1–S6', type: 'Book', likes: '1,204', downloads: '9,840', score: 94, tone: 'math' },
  { title: 'Physics Notes & Guide', type: 'Note', likes: '862', downloads: '7,120', score: 82, tone: 'physics' },
  { title: 'Past Paper 2025 — Maths', type: 'Paper', likes: '512', downloads: '6,318', score: 76, tone: 'paper' },
  { title: 'TVET Networking Module', type: 'TVET', likes: '418', downloads: '3,905', score: 61, tone: 'tvet' }
];

const visitors = [32, 40, 36, 52, 48, 64, 58, 72, 68, 84, 78, 92];
const dailyDownloads = [18, 26, 22, 34, 29, 42, 38];
const monthlyDownloads = [44, 58, 51, 70, 63, 82, 76];

function StatCard({ card }) {
  const Icon = card.icon;
  return (
    <Link to={card.to} className={`overview-stat tone-${card.tone}`}>
      <span className="overview-stat-icon"><Icon size={20} /></span>
      <span className="overview-stat-label">{card.label}</span>
      <strong>{card.value}</strong>
      <span className="overview-stat-delta"><TrendingUp size={12} /> {card.delta} <em>vs last month</em></span>
      <ArrowRight size={15} className="overview-stat-arrow" />
    </Link>
  );
}

function VisitorChart({ series }) {
  const width = 720;
  const height = 210;
  const max = Math.max(...series);
  const points = series.map((value, index) => {
    const x = (index / (series.length - 1)) * width;
    const y = height - (value / max) * (height - 30) - 15;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="overview-line-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label="Website visitors line chart">
        <defs>
          <linearGradient id="visitorArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#087BEE" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#087BEE" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4].map((line) => (
          <line key={line} x1="0" y1={line * 45 + 15} x2={width} y2={line * 45 + 15} className="overview-grid-line" />
        ))}
        <polygon points={`0,${height} ${points} ${width},${height}`} fill="url(#visitorArea)" />
        <polyline points={points} fill="none" stroke="#087BEE" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {series.map((value, index) => {
          const x = (index / (series.length - 1)) * width;
          const y = height - (value / max) * (height - 30) - 15;
          return <circle key={index} cx={x} cy={y} r="3.5" className="overview-chart-dot" />;
        })}
      </svg>
      <div className="overview-chart-labels"><span>1 Sep</span><span>8 Sep</span><span>15 Sep</span><span>22 Sep</span><span>30 Sep</span></div>
    </div>
  );
}

function BarChart({ series }) {
  const max = Math.max(...series);
  return (
    <div className="overview-bar-chart" role="img" aria-label="Bar chart">
      {series.map((value, index) => (
        <span key={index} style={{ height: `${(value / max) * 100}%` }} />
      ))}
    </div>
  );
}

function StatusBadge({ status }) {
  return <span className={`overview-badge ${status === 'Published' ? 'published' : 'draft'}`}>{status}</span>;
}

function TypeBadge({ type }) {
  return <span className={`overview-badge type-${type.toLowerCase()}`}>{type}</span>;
}

export default function Dashboard() {
  const [range, setRange] = useState('Last 30 days');
  const [url, setUrl] = useState('');

  return (
    <div className="overview-page">
      <div className="overview-intro">
        <div>
          <span className="overview-kicker">Dashboard Overview</span>
          <h2>Welcome back, Nayishimante Samuel!</h2>
          <p>Here is a clear view of your library, engagement and publishing activity.</p>
        </div>
        <div className="overview-intro-actions">
          <button type="button" className="overview-btn subtle"><CalendarDays size={15} /> Today, 26 Nov 2026</button>
          <Link to="/admin/manage/books" className="overview-btn primary"><Plus size={15} /> Add resource</Link>
        </div>
      </div>

      <div className="overview-demo-note">
        <ShieldCheck size={15} />
        <span>All figures below are design mockup values for demonstration only. Connect a verified data source before treating them as real analytics or revenue.</span>
      </div>

      <section className="overview-stat-grid" aria-label="Library statistics">
        {statCards.map((card) => <StatCard key={card.label} card={card} />)}
      </section>

      <section className="overview-panel overview-analytics">
        <header className="overview-panel-head">
          <div>
            <span className="overview-kicker">Website analytics</span>
            <h3>Visitor performance</h3>
            <p>Illustrative traffic across the selected period.</p>
          </div>
          <button type="button" className="overview-date-filter"><CalendarDays size={14} /> {range} <ChevronDown size={13} /></button>
        </header>
        <div className="overview-analytics-body">
          <div className="overview-chart-summary">
            <div><span>Total visitors</span><strong>86,420</strong><em>+12.7%</em></div>
            <div><span>Page views</span><strong>320,850</strong><em>+18.8%</em></div>
            <div><span>Avg. session</span><strong>4m 32s</strong><em>+8.4%</em></div>
          </div>
          <VisitorChart series={visitors} />
        </div>
      </section>

      <div className="overview-chart-grid">
        <section className="overview-panel">
          <header className="overview-panel-head compact">
            <div><h3>Daily downloads</h3><p>Last 7 days</p></div>
            <Download size={17} />
          </header>
          <BarChart series={dailyDownloads} />
        </section>
        <section className="overview-panel">
          <header className="overview-panel-head compact">
            <div><h3>Monthly downloads</h3><p>Last 7 months</p></div>
            <BarChart3 size={17} />
          </header>
          <BarChart series={monthlyDownloads} />
        </section>
      </div>

      <div className="overview-insight-grid">
        <section className="overview-panel">
          <header className="overview-panel-head compact">
            <div><h3>Engagement indicators</h3><p>Demonstration performance snapshot</p></div>
            <Sparkles size={17} />
          </header>
          <div className="overview-progress-list">
            {[
              { label: 'Likes performance', value: 78, tone: 'blue', icon: Heart },
              { label: 'Comments activity', value: 64, tone: 'green', icon: MessageSquare },
              { label: 'Active reading', value: 82, tone: 'yellow', icon: BookOpen },
              { label: 'Watch time', value: 71, tone: 'sky', icon: PlayCircle }
            ].map(({ label, value, tone, icon: Icon }) => (
              <div className="overview-progress-row" key={label}>
                <span className={`overview-progress-icon tone-${tone}`}><Icon size={15} /></span>
                <div><span>{label}</span><strong>{value}%</strong></div>
                <span className={`overview-progress-track tone-${tone}`}><i style={{ width: `${value}%` }} /></span>
              </div>
            ))}
          </div>
        </section>

        <section className="overview-panel">
          <header className="overview-panel-head compact">
            <div><h3>Activity mix</h3><p>How learners use the library</p></div>
            <Timer size={17} />
          </header>
          <div className="overview-activity-mix">
            {[
              { label: 'Downloads', value: '45K', icon: Download, tone: 'blue' },
              { label: 'Likes', value: '8.5K', icon: Heart, tone: 'pink' },
              { label: 'Comments', value: '2.1K', icon: MessageSquare, tone: 'purple' },
              { label: 'Watch sessions', value: '48K', icon: PlayCircle, tone: 'green' }
            ].map(({ label, value, icon: Icon, tone }) => (
              <div className={`overview-mix-card tone-${tone}`} key={label}>
                <Icon size={18} />
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="overview-panel">
        <header className="overview-panel-head">
          <div><span className="overview-kicker">Library activity</span><h3>Recent Uploads</h3></div>
          <Link to="/admin/manage/books" className="overview-text-link">Manage all resources <ArrowRight size={14} /></Link>
        </header>
        <div className="overview-table-wrap">
          <table className="overview-table">
            <thead>
              <tr><th>#</th><th>Resource title</th><th>Resource type</th><th>Upload date</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {recentUploads.map(([title, type, date, status], index) => (
                <tr key={title}>
                  <td className="overview-row-no">{String(index + 1).padStart(2, '0')}</td>
                  <td className="overview-row-title">{title}</td>
                  <td><TypeBadge type={type} /></td>
                  <td>{date}</td>
                  <td><StatusBadge status={status} /></td>
                  <td>
                    <div className="overview-row-actions">
                      <button type="button" aria-label={`View ${title}`}><Eye size={15} /></button>
                      <button type="button" aria-label={`Edit ${title}`}><Pencil size={15} /></button>
                      <button type="button" aria-label={`Delete ${title}`} className="danger"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="overview-panel">
        <header className="overview-panel-head">
          <div><span className="overview-kicker">Most popular</span><h3>Top Resources</h3></div>
          <Link to="/admin/manage/download-analytics" className="overview-text-link">View full report <ArrowRight size={14} /></Link>
        </header>
        <div className="overview-top-resources">
          {topResources.map((resource) => (
            <article className="overview-resource" key={resource.title}>
              <span className={`overview-cover cover-${resource.tone}`}>
                <BookOpen size={20} />
                <small>{resource.type}</small>
              </span>
              <div className="overview-resource-copy">
                <strong>{resource.title}</strong>
                <span><Heart size={13} /> {resource.likes} likes <i /> <Download size={13} /> {resource.downloads} downloads</span>
              </div>
              <div className="overview-popularity">
                <span>{resource.score}%</span>
                <div><i style={{ width: `${resource.score}%` }} /></div>
                <small>Popularity</small>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="overview-quick-head">
        <div><span className="overview-kicker">Quick actions</span><h3>Upload and report</h3></div>
      </section>

      <div className="overview-quick-grid">
        <section className="overview-panel quick-upload-panel">
          <span className="overview-quick-icon blue"><UploadCloud size={22} /></span>
          <h4>Upload from Computer</h4>
          <p>Upload books, notes or papers.</p>
          <div className="overview-dropzone">
            <UploadCloud size={25} />
            <strong>Drag and drop files here</strong>
            <small>PDF, JPG or PNG up to 25 MB</small>
          </div>
          <button type="button" className="overview-btn primary full">Browse Files</button>
          <div className="overview-upload-progress">
            <div><span>Upload progress</span><strong>64%</strong></div>
            <span className="overview-progress-track blue"><i style={{ width: '64%' }} /></span>
          </div>
        </section>

        <section className="overview-panel quick-upload-panel">
          <span className="overview-quick-icon green"><Globe2 size={22} /></span>
          <h4>Import from Online URL</h4>
          <p>Add an external resource link.</p>
          <form className="overview-url-form" onSubmit={(event) => event.preventDefault()}>
            <Globe2 size={16} />
            <input type="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://example.com/resource.pdf" aria-label="Resource URL" />
            <button type="submit">Add URL</button>
          </form>
          <div className="overview-url-illustration">
            <Link2Visual />
            <div><strong>Ready to import</strong><small>Paste a public PDF or document link</small></div>
          </div>
          <div className="overview-upload-progress">
            <div><span>Import progress</span><strong>32%</strong></div>
            <span className="overview-progress-track green"><i style={{ width: '32%' }} /></span>
          </div>
        </section>

        <section className="overview-panel quick-upload-panel">
          <span className="overview-quick-icon yellow"><BarChart3 size={22} /></span>
          <h4>View Reports</h4>
          <p>Open detailed analytics and exports.</p>
          <div className="overview-report-visual">
            <div className="overview-report-bars"><i /><i /><i /><i /><i /></div>
            <div className="overview-report-copy"><strong>Monthly report</strong><small>November 2026 · PDF</small></div>
            <FileDown size={19} />
          </div>
          <Link to="/admin/manage/visitor-analytics" className="overview-btn primary full">View Analytics <ArrowRight size={15} /></Link>
          <button type="button" className="overview-btn subtle full"><Download size={15} /> Download report</button>
        </section>
      </div>

      <div className="overview-footer-links">
        <Link to="/admin/advertising"><BadgeDollarSign size={15} /> Advertising & revenue</Link>
        <Link to="/admin/manage/website-settings"><SettingsLink /> Website settings</Link>
        <Link to="/admin/manage/profile"><UserRoundLink /> Admin profile</Link>
      </div>
    </div>
  );
}

function Link2Visual() {
  return (
    <span className="overview-link-visual">
      <Globe2 size={20} />
    </span>
  );
}

function SettingsLink() {
  return <span aria-hidden="true"><Wrench size={15} /></span>;
}

function UserRoundLink() {
  return <span aria-hidden="true"><Users size={15} /></span>;
}
