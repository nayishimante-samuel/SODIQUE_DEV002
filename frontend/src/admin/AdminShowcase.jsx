import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ArrowRight, BadgeDollarSign, BarChart3, Bell, BookOpen, CalendarDays, CheckCircle2,
  ChevronDown, ClipboardCheck, Clock3, Download, Eye, Facebook, FileDown, FileText,
  FileStack, Filter, FlaskConical, Globe2, GraduationCap, Heart, Image as ImageIcon,
  Instagram, LayoutDashboard, Link2, Mail, MapPin, Megaphone, Menu, MessageSquare,
  MoreHorizontal, MousePointerClick, Pencil, Phone, PieChart, PlayCircle, Plus,
  Presentation, Search, Settings, ShieldCheck, Sparkles, Tags, Timer, Trash2,
  TrendingUp, UploadCloud, UserRound, Users, Wrench, Youtube, Zap
} from 'lucide-react';
import { adminPageTitles } from './adminPages';

const icons = {
  ArrowRight, BadgeDollarSign, BarChart3, Bell, BookOpen, CalendarDays, CheckCircle2,
  ChevronDown, ClipboardCheck, Clock3, Download, Eye, Facebook, FileDown, FileText,
  FileStack, Filter, FlaskConical, Globe2, GraduationCap, Heart, ImageIcon,
  Instagram, LayoutDashboard, Link2, Mail, MapPin, Megaphone, Menu, MessageSquare,
  MoreHorizontal, MousePointerClick, Pencil, Phone, PieChart, PlayCircle, Plus,
  Presentation, Search, Settings, ShieldCheck, Sparkles, Tags, Timer, Trash2,
  TrendingUp, UploadCloud, UserRound, Users, Wrench, Youtube, Zap
};

const Icon = ({ name, size = 18 }) => {
  const Component = icons[name] || Sparkles;
  return <Component size={size} />;
};

const mock = {
  books: [
    ['Mathematics S1–S6', 'Book', '12 Nov 2026', 'Published', '1,204', '9,840'],
    ['Physics Notes & Guide', 'Note', '08 Nov 2026', 'Published', '862', '7,120'],
    ['TVET Networking Module', 'TVET', '02 Nov 2026', 'Draft', '418', '3,905'],
    ['Chemistry Book Form 3', 'Book', '28 Oct 2026', 'Published', '634', '5,472'],
    ['Past Paper 2025 — Maths', 'Paper', '21 Oct 2026', 'Published', '512', '6,318']
  ],
  comments: [
    ['Nayishimante A.', 'Mathematics S1–S6', '20 Nov 2026', 'Pending'],
    ['Uwimana J.', 'TVET Networking Module', '19 Nov 2026', 'Approved'],
    ['Mugisha R.', 'Past Paper 2025 — Maths', '18 Nov 2026', 'Reported'],
    ['Keneza B.', 'Physics Notes & Guide', '17 Nov 2026', 'Approved']
  ],
  advertisers: [
    ['Kigali Learning Centre', 'contact@kigalilearning.rw', 'Active', '$1,200', 'Paid'],
    ['Rwanda Skills Institute', 'hello@rwandaskills.rw', 'Scheduled', '$950', 'Paid'],
    ['Future Books Ltd', 'info@futurebooks.rw', 'Pending Payment', '$600', 'Unpaid'],
    ['Umbrella Education', 'partners@umbrella.rw', 'Draft', '$400', 'Unpaid']
  ]
};

const pages = {
  books: {
    metrics: [
      { label: 'Total Books', value: '1,250', icon: 'BookOpen', tone: 'blue', delta: '+8.2%' },
      { label: 'Published', value: '1,184', icon: 'CheckCircle2', tone: 'green', delta: '+5.4%' },
      { label: 'Drafts', value: '66', icon: 'FileText', tone: 'yellow', delta: '-2.1%' },
      { label: 'Downloads', value: '45K', icon: 'Download', tone: 'sky', delta: '+12.6%' }
    ],
    sections: [
      { type: 'filters', title: 'Filter books', chips: ['All books', 'Published', 'Drafts', 'Mathematics', 'Physics', 'TVET'] },
      { type: 'table', title: 'Books Library', columns: ['Resource title', 'Type', 'Upload date', 'Status', 'Likes', 'Downloads', 'Actions'], rows: mock.books },
      { type: 'form', title: 'Add New Book', columns: 2, fields: [
        { label: 'Book title', placeholder: 'e.g. Mathematics for Secondary Schools' },
        { label: 'Subject', type: 'select', options: ['Mathematics', 'Physics', 'English', 'TVET'] },
        { label: 'Description', type: 'textarea', span: 2, placeholder: 'Write a short description...' },
        { label: 'Category', type: 'select', options: ['Books', 'Notes', 'TVET'] },
        { label: 'Education level', type: 'select', options: ['Primary', 'Secondary', 'TVET', 'TTC'] },
        { label: 'Class', type: 'select', options: ['P1–P6', 'S1–S6', 'TVET Level 3'] },
        { label: 'Academic year', placeholder: '2026' },
        { label: 'Book cover', type: 'upload', span: 2 },
        { label: 'PDF document', type: 'upload', span: 2 }
      ], actions: ['Save Draft', 'Publish Book'] }
    ]
  },
  papers: {
    metrics: [
      { label: 'Past Papers', value: '450', icon: 'FileStack', tone: 'blue', delta: '+4.8%' },
      { label: 'This Year', value: '128', icon: 'CalendarDays', tone: 'green', delta: '+9.3%' },
      { label: 'Marking Guides', value: '96', icon: 'FileText', tone: 'yellow', delta: '+3.1%' },
      { label: 'Downloads', value: '12.4K', icon: 'Download', tone: 'sky', delta: '+15.2%' }
    ],
    sections: [
      { type: 'form', title: 'Upload Examination Paper', columns: 2, fields: [
        { label: 'Paper title', placeholder: 'e.g. Mathematics Paper 2' },
        { label: 'Examination year', placeholder: '2025' },
        { label: 'Education level', type: 'select', options: ['Primary', 'Secondary', 'TVET', 'TTC'] },
        { label: 'Class', type: 'select', options: ['P6', 'S3', 'S6', 'TVET Level 3'] },
        { label: 'Subject', type: 'select', options: ['Mathematics', 'Physics', 'English'] },
        { label: 'Examination type', type: 'select', options: ['National Examination', 'Mock Examination'] },
        { label: 'PDF document', type: 'upload', span: 2 },
        { label: 'Marking guide', type: 'upload', span: 2 },
        { label: 'Publication status', type: 'select', options: ['Draft', 'Published'] }
      ], actions: ['Save Draft', 'Publish Paper'] },
      { type: 'table', title: 'Past Papers', columns: ['Paper title', 'Level', 'Year', 'Status', 'Downloads', 'Actions'], rows: [
        ['Past Paper 2025 — Maths', 'Secondary', '2025', 'Published', '6,318', ''],
        ['Primary Leaving Exam', 'Primary', '2025', 'Published', '4,920', ''],
        ['TVET Electrical Installation', 'TVET', '2024', 'Draft', '1,884', '']
      ] }
    ]
  },
  announcements: {
    metrics: [
      { label: 'Announcements', value: '120', icon: 'Megaphone', tone: 'blue', delta: '+6.7%' },
      { label: 'Published', value: '104', icon: 'CheckCircle2', tone: 'green', delta: '+4.2%' },
      { label: 'Scheduled', value: '9', icon: 'Clock3', tone: 'yellow', delta: '+2' },
      { label: 'Drafts', value: '7', icon: 'FileText', tone: 'sky', delta: '-1' }
    ],
    sections: [
      { type: 'form', title: 'Create Announcement', columns: 2, fields: [
        { label: 'Announcement title', placeholder: 'Enter a clear title', span: 2 },
        { label: 'Description', type: 'textarea', span: 2, placeholder: 'Write the announcement...' },
        { label: 'Upload image', type: 'upload' },
        { label: 'Attach PDF', type: 'upload' },
        { label: 'Online source URL', placeholder: 'https://...' },
        { label: 'Publication date', type: 'date' },
        { label: 'Schedule publication', type: 'select', options: ['Publish now', 'Schedule for later'] }
      ], actions: ['Save Draft', 'Publish Announcement'] },
      { type: 'table', title: 'Announcements', columns: ['Title', 'Date', 'Status', 'Views', 'Actions'], rows: [
        ['New TVET modules added', '18 Nov 2026', 'Published', '2,410', ''],
        ['2026 revision begins', '11 Nov 2026', 'Published', '1,882', ''],
        ['Welcome to NesaHub', '04 Nov 2026', 'Draft', '0', '']
      ] }
    ]
  },
  comments: {
    metrics: [
      { label: 'Total Comments', value: '2.1K', icon: 'MessageSquare', tone: 'blue', delta: '+11.4%' },
      { label: 'Pending', value: '38', icon: 'Clock3', tone: 'yellow', delta: '-6' },
      { label: 'Approved', value: '1,942', icon: 'CheckCircle2', tone: 'green', delta: '+9.1%' },
      { label: 'Reported', value: '12', icon: 'ShieldCheck', tone: 'red', delta: '-3' }
    ],
    sections: [
      { type: 'filters', title: 'Moderation queue', chips: ['Pending comments', 'Approved comments', 'Reported comments'] },
      { type: 'table', title: 'Comment Moderation', columns: ['Author', 'Resource title', 'Date', 'Status', 'Actions'], rows: mock.comments, moderation: true }
    ]
  },
  analytics: {
    metrics: [
      { label: 'Page Views', value: '320K', icon: 'Eye', tone: 'blue', delta: '+18.2%' },
      { label: 'Unique Visitors', value: '86K', icon: 'Users', tone: 'green', delta: '+12.7%' },
      { label: 'Avg. Read Time', value: '4m 32s', icon: 'Timer', tone: 'yellow', delta: '+8.4%' },
      { label: 'Watch Sessions', value: '48K', icon: 'PlayCircle', tone: 'sky', delta: '+15.1%' }
    ],
    sections: [
      { type: 'chart', title: 'Website Visitors', subtitle: 'Daily visitors over the last 30 days', chart: 'line', series: [32, 40, 36, 52, 48, 64, 58, 72, 68, 84, 78, 92] },
      { type: 'chart-row', charts: [
        { title: 'Daily Downloads', chart: 'bar', series: [18, 24, 20, 32, 28, 40, 36] },
        { title: 'Monthly Downloads', chart: 'bar', series: [42, 55, 48, 68, 60, 82, 74] }
      ] },
      { type: 'progress', title: 'Engagement Health', items: [
        { label: 'Likes performance', value: 78, tone: 'blue' },
        { label: 'Comments activity', value: 64, tone: 'green' },
        { label: 'Active reading', value: 82, tone: 'yellow' },
        { label: 'Watch time', value: 71, tone: 'sky' }
      ] }
    ]
  },
  advertising: {
    demo: true,
    metrics: [
      { label: 'Ad Impressions', value: '184,320', icon: 'Eye', tone: 'blue', delta: '+14.8%' },
      { label: 'Ad Clicks', value: '4,120', icon: 'MousePointerClick', tone: 'green', delta: '+9.3%' },
      { label: 'Est. Revenue', value: '$486.20', icon: 'BadgeDollarSign', tone: 'yellow', delta: '+12.1%' },
      { label: 'RPM', value: '$2.64', icon: 'TrendingUp', tone: 'sky', delta: '+0.18' },
      { label: 'Active Ads', value: '6', icon: 'CheckCircle2', tone: 'green', delta: '+2' },
      { label: 'Pending Ads', value: '3', icon: 'Clock3', tone: 'yellow', delta: '-1' }
    ],
    sections: [
      { type: 'chart', title: 'Advertising Performance', subtitle: 'Impressions and estimated revenue', chart: 'line', series: [28, 36, 32, 48, 44, 62, 58, 76, 70, 88, 82, 96] },
      { type: 'cards', title: 'Revenue Sources', items: [
        { title: 'Google AdSense', value: '$312.40', icon: 'Globe2', tone: 'blue', note: 'Requires approved account' },
        { title: 'Direct Advertising', value: '$128.80', icon: 'BadgeDollarSign', tone: 'green', note: 'Campaigns booked directly' },
        { title: 'Sponsorships', value: '$45.00', icon: 'Sparkles', tone: 'yellow', note: 'Institution partnerships' }
      ] },
      { type: 'links', title: 'Advertising Tools', items: [
        { label: 'Google AdSense', to: '/admin/advertising/adsense', icon: 'Globe2', detail: 'Connect and monitor your publisher account' },
        { label: 'Manage Placements', to: '/admin/advertising/placements', icon: 'LayoutDashboard', detail: 'Control where ads appear on the site' },
        { label: 'Direct Advertisers', to: '/admin/advertising/direct', icon: 'Users', detail: 'Manage companies, schools and businesses' },
        { label: 'Sponsored Content', to: '/admin/advertising/sponsored', icon: 'Sparkles', detail: 'Label and review sponsored resources' },
        { label: 'Sponsorships', to: '/admin/advertising/sponsorships', icon: 'BadgeDollarSign', detail: 'Partnerships and sponsorship packages' },
        { label: 'Revenue Analytics', to: '/admin/advertising/revenue', icon: 'PieChart', detail: 'Financial performance and reports' },
        { label: 'Advertising Settings', to: '/admin/advertising/settings', icon: 'Settings', detail: 'Privacy, frequency and display rules' }
      ] }
    ]
  },
  adsense: {
    demo: true,
    sections: [
      { type: 'adsense' },
      { type: 'chart', title: 'Estimated Earnings', subtitle: 'Demonstration data only', chart: 'bar', series: [24, 32, 28, 44, 40, 58, 52, 70] },
      { type: 'cards', title: 'Account Snapshot', items: [
        { title: 'Publisher ID', value: 'Not connected', icon: 'UserRound', tone: 'blue', note: 'Connect an approved AdSense account' },
        { title: 'Approval Status', value: 'Not submitted', icon: 'ShieldCheck', tone: 'yellow', note: 'Website approval is required' },
        { title: 'Payment Status', value: 'No payments', icon: 'BadgeDollarSign', tone: 'green', note: 'Payments begin after verification' }
      ] }
    ]
  },
  placements: {
    sections: [
      { type: 'placements' }
    ]
  },
  direct: {
    sections: [
      { type: 'form', title: 'Add New Advertiser', columns: 2, fields: [
        { label: 'Advertiser name', placeholder: 'Company or institution name' },
        { label: 'Company logo', type: 'upload' },
        { label: 'Contact email', placeholder: 'name@example.com' },
        { label: 'Contact phone', placeholder: '+250 ...' },
        { label: 'Advertisement title', placeholder: 'Campaign title' },
        { label: 'Advertisement image', type: 'upload' },
        { label: 'Destination URL', placeholder: 'https://...' },
        { label: 'Start date', type: 'date' },
        { label: 'End date', type: 'date' },
        { label: 'Advertising price', placeholder: '$0.00' },
        { label: 'Campaign status', type: 'select', options: ['Draft', 'Pending Payment', 'Scheduled', 'Active', 'Expired'] }
      ], actions: ['Save Campaign', 'Publish Campaign'] },
      { type: 'table', title: 'Direct Advertisers', columns: ['Advertiser', 'Contact email', 'Campaign status', 'Price', 'Payment', 'Actions'], rows: mock.advertisers }
    ]
  },
  sponsored: {
    sections: [
      { type: 'cards', title: 'Sponsored Content Types', items: [
        { title: 'Sponsored Books', value: '4 live', icon: 'BookOpen', tone: 'blue', note: 'Clearly labelled as Sponsored' },
        { title: 'Sponsored Announcements', value: '2 live', icon: 'Megaphone', tone: 'green', note: 'Disclosure shown on public page' },
        { title: 'Sponsored Courses', value: '6 live', icon: 'GraduationCap', tone: 'yellow', note: 'No misleading claims allowed' },
        { title: 'Institution Profiles', value: '3 live', icon: 'Presentation', tone: 'sky', note: 'Partner profiles with disclosure' }
      ] },
      { type: 'table', title: 'Sponsored Items', columns: ['Content title', 'Type', 'Sponsor', 'Status', 'Disclosure', 'Actions'], rows: [
        ['Advanced ICT Practice', 'Book', 'Future Books Ltd', 'Active', 'Sponsored', ''],
        ['Career Week 2026', 'Announcement', 'Kigali Learning Centre', 'Scheduled', 'Advertisement', ''],
        ['ICT Skills Course', 'Course', 'Rwanda Skills Institute', 'Active', 'Sponsored', '']
      ] }
    ]
  },
  sponsorships: {
    sections: [
      { type: 'cards', title: 'Sponsorship Overview', items: [
        { title: 'Active Partners', value: '8', icon: 'Users', tone: 'blue', note: 'Schools, companies and institutions' },
        { title: 'Sponsored Projects', value: '12', icon: 'Sparkles', tone: 'green', note: 'Learning resources and events' },
        { title: 'Contract Value', value: '$18,400', icon: 'BadgeDollarSign', tone: 'yellow', note: 'Across current agreements' },
        { title: 'Payments Received', value: '$11,250', icon: 'CheckCircle2', tone: 'sky', note: 'Verified receipts only' }
      ] },
      { type: 'table', title: 'Sponsorship Agreements', columns: ['Partner', 'Package', 'Contract period', 'Amount', 'Payment', 'Actions'], rows: [
        ['Rwanda Skills Institute', 'Gold', 'Jan–Dec 2026', '$4,800', 'Paid', ''],
        ['Kigali Learning Centre', 'Silver', 'Jun–Nov 2026', '$2,400', 'Paid', ''],
        ['Umbrella Education', 'Bronze', 'Sep 2026–Feb 2027', '$1,200', 'Pending', '']
      ] }
    ]
  },
  revenue: {
    demo: true,
    metrics: [
      { label: 'Total Revenue', value: '$486.20', icon: 'BadgeDollarSign', tone: 'blue', delta: '+12.1%' },
      { label: "Today's Revenue", value: '$18.40', icon: 'Zap', tone: 'green', delta: '+4.6%' },
      { label: 'This Month', value: '$142.80', icon: 'CalendarDays', tone: 'yellow', delta: '+9.8%' },
      { label: 'Annual Revenue', value: '$1,284.60', icon: 'TrendingUp', tone: 'sky', delta: '+21.4%' }
    ],
    sections: [
      { type: 'filters', title: 'Date range', chips: ['Today', 'Last 7 Days', 'Last 30 Days', 'Last 3 Months', 'Last 12 Months', 'Custom Range'] },
      { type: 'chart', title: 'Revenue Performance', subtitle: 'Illustrative figures — connect a data source for actual revenue', chart: 'line', series: [22, 30, 28, 42, 38, 56, 50, 68, 62, 80, 74, 92] },
      { type: 'chart-row', charts: [
        { title: 'AdSense Revenue', chart: 'bar', series: [30, 42, 38, 54, 48, 66] },
        { title: 'Direct & Sponsorship', chart: 'bar', series: [18, 26, 22, 34, 30, 44] }
      ] },
      { type: 'export', title: 'Financial Reports', note: 'Create CSV or PDF reports after connecting a verified revenue source.' }
    ]
  },
  'ad-settings': {
    sections: [
      { type: 'toggles', title: 'Advertising Controls', items: [
        { label: 'Enable Google AdSense', detail: 'Only after account approval', checked: false },
        { label: 'Enable Direct Advertisements', detail: 'Campaigns from verified partners', checked: true },
        { label: 'Enable Sponsored Content', detail: 'Sponsored items must be labelled', checked: true },
        { label: 'Desktop Advertisements', detail: 'Show placements on large screens', checked: true },
        { label: 'Mobile Advertisements', detail: 'Use compact mobile banners', checked: true },
        { label: 'Privacy & Consent', detail: 'Respect visitor consent choices', checked: true }
      ] },
      { type: 'form', title: 'Frequency & Policy', columns: 2, fields: [
        { label: 'Maximum ads per page', type: 'select', options: ['2', '3', '4', '5'] },
        { label: 'Ad refresh interval', type: 'select', options: ['Disabled', '30 seconds', '60 seconds'] },
        { label: 'Policy notes', type: 'textarea', span: 2, placeholder: 'No fake clicks, no misleading placement, no interference with learning.' }
      ], actions: ['Save Advertising Settings'] }
    ]
  },
  profile: {
    sections: [
      { type: 'profile' },
      { type: 'form', title: 'Change Password', columns: 2, fields: [
        { label: 'Current password', type: 'password' },
        { label: 'New password', type: 'password' },
        { label: 'Confirm new password', type: 'password' }
      ], actions: ['Update Password'] }
    ]
  },
  'website-settings': {
    sections: [
      { type: 'form', title: 'Website Identity', columns: 2, fields: [
        { label: 'Website name', value: 'NesaHub' },
        { label: 'Tagline', value: 'Your Knowledge, Your Future, Your Success.' },
        { label: 'Logo', type: 'upload', span: 2 },
        { label: 'Contact email', value: 'nayishimantesodique@gmail.com' },
        { label: 'Phone', value: '0781092387' },
        { label: 'Location', value: 'Kigali, Rwanda' },
        { label: 'SEO title', value: 'NesaHub' },
        { label: 'SEO description', type: 'textarea', span: 2, value: 'Free educational resources for Rwanda.' }
      ], actions: ['Save Changes'] },
      { type: 'toggles', title: 'Homepage Sections', items: [
        { label: 'Featured Books', detail: 'Show featured books section', checked: true },
        { label: 'Latest Notes', detail: 'Show newly uploaded notes', checked: true },
        { label: 'Past Papers', detail: 'Show examination papers', checked: true },
        { label: 'Advertisements', detail: 'Allow approved ad placements', checked: false }
      ] }
    ]
  }
};

function cloneConfig(config) {
  return JSON.parse(JSON.stringify(config));
}

function resourcePage(base, title, options = {}) {
  const config = cloneConfig(base);
  const shortTitle = title.replace(' Management', '');
  config.sections = config.sections.map((section) => {
    if (section.type === 'form') return { ...section, title: options.formTitle || `Add New ${shortTitle}` };
    if (section.type === 'table') return { ...section, title: options.tableTitle || `${shortTitle} Library` };
    if (section.type === 'filters') return { ...section, title: `${shortTitle} filters` };
    return section;
  });
  if (options.primaryMetric) config.metrics[0] = { ...config.metrics[0], label: options.primaryMetric };
  return config;
}

function analyticsPage(title, primaryLabel, primaryValue) {
  const config = cloneConfig(pages.analytics);
  config.metrics[0] = { ...config.metrics[0], label: primaryLabel, value: primaryValue };
  config.sections[0] = { ...config.sections[0], title: `${title} trend` };
  return config;
}

const resolvedPages = {
  ...pages,
  notes: resourcePage(pages.books, 'Notes Management', { formTitle: 'Upload New Note', primaryMetric: 'Total Notes' }),
  tvet: resourcePage(pages.books, 'TVET Management', { formTitle: 'Add TVET Resource' }),
  science: resourcePage(pages.books, 'Science Management', { formTitle: 'Add Science Resource' }),
  primary: resourcePage(pages.books, 'Primary Management', { formTitle: 'Add Primary Resource' }),
  secondary: resourcePage(pages.books, 'Secondary Management', { formTitle: 'Add Secondary Resource' }),
  ttc: resourcePage(pages.books, 'TTC Management', { formTitle: 'Add TTC Resource' }),
  assessments: resourcePage(pages.papers, 'Assessments', { formTitle: 'Upload Assessment', tableTitle: 'Assessment Library' }),
  'teaching-resources': resourcePage(pages.papers, 'Teaching Resources', { formTitle: 'Add Teaching Resource', tableTitle: 'Teaching Resource Library' }),
  'likes-analytics': analyticsPage('Likes Analytics', 'Total Likes', '8.5K'),
  'download-analytics': analyticsPage('Download Analytics', 'Total Downloads', '45K'),
  'watch-time-analytics': analyticsPage('Watch Time Analytics', 'Total Watch Time', '18.4K hrs'),
  'visitor-analytics': analyticsPage('Visitor Analytics', 'Total Visitors', '86K'),
  categories: pages['website-settings']
};

function MetricCard({ metric }) {
  return (
    <article className={`premium-admin-metric metric-${metric.tone}`}>
      <span className="metric-icon"><Icon name={metric.icon} size={20} /></span>
      <div className="metric-copy">
        <span>{metric.label}</span>
        <strong>{metric.value}</strong>
      </div>
      <span className="metric-delta"><TrendingUp size={12} /> {metric.delta}</span>
    </article>
  );
}

function LineChart({ series }) {
  const width = 600;
  const height = 180;
  const max = Math.max(...series);
  const points = series.map((value, index) => {
    const x = (index / (series.length - 1)) * width;
    const y = height - (value / max) * (height - 24) - 12;
    return `${x},${y}`;
  }).join(' ');
  const area = `0,${height} ${points} ${width},${height}`;
  return (
    <svg className="admin-line-chart" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label="Line chart">
      <defs>
        <linearGradient id="lineFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#087BEE" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#087BEE" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((line) => <line key={line} x1="0" y1={line * 48} x2={width} y2={line * 48} className="chart-grid" />)}
      <polygon points={area} fill="url(#lineFill)" />
      <polyline points={points} fill="none" stroke="#087BEE" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {series.map((value, index) => {
        const x = (index / (series.length - 1)) * width;
        const y = height - (value / max) * (height - 24) - 12;
        return <circle key={index} cx={x} cy={y} r="3" className="chart-dot" />;
      })}
    </svg>
  );
}

function BarChart({ series }) {
  const max = Math.max(...series);
  return (
    <div className="admin-bar-chart" role="img" aria-label="Bar chart">
      {series.map((value, index) => (
        <span key={index} style={{ height: `${(value / max) * 100}%` }} />
      ))}
    </div>
  );
}

function Panel({ title, subtitle, action, children, className = '' }) {
  return (
    <section className={`premium-admin-panel ${className}`}>
      {(title || action) && (
        <header className="premium-panel-head">
          <div>
            {title && <h3>{title}</h3>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

function FilterChips({ chips }) {
  const [active, setActive] = useState(chips[0]);
  return (
    <div className="premium-filter-row">
      {chips.map((chip) => (
        <button type="button" key={chip} className={active === chip ? 'active' : ''} onClick={() => setActive(chip)}>{chip}</button>
      ))}
    </div>
  );
}

function DataTable({ columns, rows, moderation = false }) {
  return (
    <div className="premium-table-wrap">
      <table className="premium-table">
        <thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              <td className="table-primary">{row[0]}</td>
              {row.slice(1, -1).map((cell, cellIndex) => (
                <td key={cellIndex}>
                  {['Published', 'Active', 'Approved', 'Paid'].includes(cell) ? <span className="admin-badge success">{cell}</span>
                    : ['Draft', 'Pending', 'Pending Payment', 'Unpaid', 'Reported'].includes(cell) ? <span className="admin-badge warning">{cell}</span>
                      : ['Book', 'Note', 'Paper', 'TVET'].includes(cell) ? <span className="admin-badge info">{cell}</span>
                        : cell}
                </td>
              ))}
              <td>
                <div className="table-actions">
                  <button type="button" aria-label="View"><Eye size={15} /></button>
                  <button type="button" aria-label="Edit"><Pencil size={15} /></button>
                  {moderation && <button type="button" aria-label="Approve"><CheckCircle2 size={15} /></button>}
                  <button type="button" aria-label="Delete" className="danger"><Trash2 size={15} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FormSection({ section }) {
  return (
    <Panel title={section.title} action={<span className="premium-form-hint"><ShieldCheck size={13} /> Visual form — no data is sent</span>}>
      <form className={`premium-admin-form columns-${section.columns || 2}`} onSubmit={(event) => event.preventDefault()}>
        {section.fields.map((field, index) => (
          <label key={`${field.label}-${index}`} className={field.span === 2 ? 'span-2' : ''}>
            <span>{field.label}</span>
            {field.type === 'textarea' ? <textarea rows={3} defaultValue={field.value || ''} placeholder={field.placeholder} />
              : field.type === 'select' ? <select defaultValue={field.value || ''}><option value="">Choose…</option>{field.options?.map((option) => <option key={option}>{option}</option>)}</select>
                : field.type === 'upload' ? <span className="premium-dropzone"><UploadCloud size={20} /><strong>Choose file or drag here</strong><small>PDF, JPG or PNG</small></span>
                  : <input type={field.type || 'text'} defaultValue={field.value || ''} placeholder={field.placeholder} />}
          </label>
        ))}
        <div className="premium-form-actions span-2">
          {(section.actions || ['Save Changes']).map((action, index) => (
            <button type="button" key={action} className={index === (section.actions?.length - 1) && index > 0 ? 'primary' : ''}>{action}</button>
          ))}
        </div>
      </form>
    </Panel>
  );
}

function ChartSection({ section }) {
  return (
    <Panel title={section.title} subtitle={section.subtitle} action={<button type="button" className="premium-date-filter"><CalendarDays size={14} /> Last 30 days <ChevronDown size={13} /></button>}>
      <LineChart series={section.series} />
    </Panel>
  );
}

function AdSenseSection() {
  const states = ['Not Connected', 'Pending Approval', 'Connected', 'Active', 'Account Requires Attention'];
  const [active, setActive] = useState('Not Connected');
  return (
    <Panel title="Google AdSense Integration" subtitle="Connect only after your application is approved by Google.">
      <div className="adsense-hero">
        <span className="adsense-mark"><span>G</span> AdSense</span>
        <div>
          <h4>Turn genuine traffic into legitimate revenue</h4>
          <p>NesaHub never implies approval before Google confirms it. Connect an approved publisher account to begin showing compliant ads.</p>
          <button type="button" className="btn-primary-glow">Connect Google AdSense <ArrowRight size={15} /></button>
        </div>
      </div>
      <div className="adsense-states">
        {states.map((state) => (
          <button type="button" key={state} className={active === state ? 'active' : ''} onClick={() => setActive(state)}>{state}</button>
        ))}
      </div>
      <div className="adsense-status-card">
        <span className={`status-orb ${active.toLowerCase().replace(/\s+/g, '-')}`} />
        <div><strong>Current view: {active}</strong><p>Demonstration interface. No account is connected and no earnings are real.</p></div>
      </div>
    </Panel>
  );
}

const placements = [
  ['Homepage Top Banner', '970 × 90', 'Above hero', true],
  ['Homepage Middle Banner', '970 × 250', 'Between sections', true],
  ['Homepage Sidebar Advertisement', '300 × 600', 'Right rail', false],
  ['Between Featured Books', '728 × 90', 'After book row', true],
  ['Between Educational Notes', '728 × 90', 'After notes row', false],
  ['Past Papers Page Advertisement', '970 × 90', 'Below filters', true],
  ['Resource Details Advertisement', '300 × 250', 'Beside resource', false],
  ['Footer Advertisement', '970 × 90', 'Above footer', true],
  ['Mobile Banner Advertisement', '320 × 100', 'Mobile only', true]
];

function PlacementsSection() {
  const [enabled, setEnabled] = useState(() => Object.fromEntries(placements.map((item, index) => [index, item[3]])));
  return (
    <Panel title="Manage Advertisement Placements" subtitle="Preview exactly where ads appear. Educational content is never covered or interrupted.">
      <div className="placement-grid">
        {placements.map(([name, size, position], index) => (
          <article className="placement-card" key={name}>
            <div className="placement-preview"><span>AD PREVIEW</span><small>{size}</small></div>
            <div className="placement-info">
              <strong>{name}</strong>
              <small>{position}</small>
              <div className="placement-actions">
                <button type="button" aria-label="Edit placement"><Pencil size={14} /></button>
                <button type="button" className={`premium-switch ${enabled[index] ? 'on' : ''}`} onClick={() => setEnabled((current) => ({ ...current, [index]: !current[index] }))} aria-label={`Toggle ${name}`}><i /></button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="placement-policy"><ShieldCheck size={16} /> Ads are clearly separated from learning resources and never block reading or downloads.</div>
    </Panel>
  );
}

function ToggleSection({ section }) {
  const [values, setValues] = useState(() => Object.fromEntries(section.items.map((item, index) => [index, item.checked])));
  return (
    <Panel title={section.title}>
      <div className="premium-toggle-list">
        {section.items.map((item, index) => (
          <div className="premium-toggle-row" key={item.label}>
            <div><strong>{item.label}</strong><small>{item.detail}</small></div>
            <button type="button" className={`premium-switch ${values[index] ? 'on' : ''}`} onClick={() => setValues((current) => ({ ...current, [index]: !current[index] }))} aria-label={`Toggle ${item.label}`}><i /></button>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function ProgressSection({ section }) {
  return (
    <Panel title={section.title}>
      <div className="premium-progress-grid">
        {section.items.map((item) => (
          <div className="premium-progress-item" key={item.label}>
            <div><span>{item.label}</span><strong>{item.value}%</strong></div>
            <span className={`premium-progress progress-${item.tone}`}><i style={{ width: `${item.value}%` }} /></span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function CardSection({ section }) {
  return (
    <Panel title={section.title}>
      <div className="premium-card-grid">
        {section.items.map((item) => (
          <article className="premium-info-card" key={item.title}>
            <span className={`info-icon tone-${item.tone}`}><Icon name={item.icon} size={20} /></span>
            <strong>{item.title}</strong>
            <h4>{item.value}</h4>
            <p>{item.note}</p>
          </article>
        ))}
      </div>
    </Panel>
  );
}

function LinkSection({ section }) {
  return (
    <Panel title={section.title}>
      <div className="premium-link-grid">
        {section.items.map((item) => (
          <a href={item.to} key={item.label} className="premium-link-card">
            <span><Icon name={item.icon} size={20} /></span>
            <div><strong>{item.label}</strong><small>{item.detail}</small></div>
            <ArrowRight size={16} />
          </a>
        ))}
      </div>
    </Panel>
  );
}

function ExportSection({ section }) {
  return (
    <Panel title={section.title}>
      <p className="premium-export-note">{section.note}</p>
      <div className="premium-export-actions">
        <button type="button"><FileDown size={16} /> Export CSV</button>
        <button type="button"><FileText size={16} /> Export PDF</button>
      </div>
    </Panel>
  );
}

function ProfileSection() {
  return (
    <Panel title="Administrator Profile">
      <div className="premium-profile-card">
        <div className="premium-avatar-large">NS</div>
        <div className="premium-profile-fields">
          <label><span>Full name</span><input defaultValue="Nayishimante Samuel" readOnly /></label>
          <label><span>Email</span><input defaultValue="nayishimantesodique@gmail.com" readOnly /></label>
          <label><span>Phone</span><input defaultValue="0781092387" /></label>
          <label><span>Role</span><input defaultValue="Administrator" readOnly /></label>
        </div>
      </div>
    </Panel>
  );
}

function SectionRenderer({ section }) {
  switch (section.type) {
    case 'filters': return <Panel title={section.title}><FilterChips chips={section.chips} /></Panel>;
    case 'table': return <Panel title={section.title}><DataTable columns={section.columns} rows={section.rows} moderation={section.moderation} /></Panel>;
    case 'form': return <FormSection section={section} />;
    case 'chart': return <ChartSection section={section} />;
    case 'chart-row': return (
      <div className="premium-chart-row">
        {section.charts.map((chart) => <Panel key={chart.title} title={chart.title}><BarChart series={chart.series} /></Panel>)}
      </div>
    );
    case 'progress': return <ProgressSection section={section} />;
    case 'cards': return <CardSection section={section} />;
    case 'links': return <LinkSection section={section} />;
    case 'adsense': return <AdSenseSection />;
    case 'placements': return <PlacementsSection />;
    case 'toggles': return <ToggleSection section={section} />;
    case 'export': return <ExportSection section={section} />;
    case 'profile': return <ProfileSection />;
    default: return null;
  }
}

export default function AdminShowcase({ page }) {
  const location = useLocation();
  const config = resolvedPages[page] || pages.books;
  const title = adminPageTitles[location.pathname]?.[0] || adminPageTitles[`/admin/${page}`]?.[0] || 'Dashboard';
  const description = adminPageTitles[location.pathname]?.[1] || 'Professional, visual management interface for Nayishimante Samuel.';

  return (
    <div className="premium-admin-page">
      <div className="premium-admin-intro">
        <div>
          <span className="premium-admin-kicker">NesaHub administration</span>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <div className="premium-admin-intro-actions">
          <button type="button"><Search size={15} /> Search</button>
          <button type="button" className="primary"><Plus size={15} /> Add New</button>
        </div>
      </div>

      {config.demo && (
        <div className="premium-demo-banner"><ShieldCheck size={16} /> Demonstration data only — connect a verified data source before treating any figure as real revenue.</div>
      )}

      {config.metrics && (
        <div className={`premium-admin-metrics metrics-${config.metrics.length}`}>
          {config.metrics.map((metric) => <MetricCard key={metric.label} metric={metric} />)}
        </div>
      )}

      {config.sections.map((section, index) => <SectionRenderer key={index} section={section} />)}
    </div>
  );
}
