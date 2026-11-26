import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown, Menu, Search, X, ShieldCheck, BookOpen, Sparkles, ExternalLink, UserRound
} from 'lucide-react';
import Logo from './Logo';
import { useSite } from '../context/SiteContext';
function buildNav(meta) {
  const tvetTrades = meta.trades || [];
  const scienceNames = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science'];
  const science = (meta.subjects || []).filter((subject) => scienceNames.includes(subject.name));
  const primary = (meta.classes || []).filter((item) => /^P[1-6]$/i.test(item.name));
  const secondary = (meta.classes || []).filter((item) => /^S[1-6]$/i.test(item.name));
  const oLevelClass = secondary.find((item) => /^S3$/i.test(item.name));
  const ttcPrograms = (meta.ttcPrograms || []).slice(0, 9);

  return [
    { label: 'Home', to: '/' },
    {
      label: 'TVET Notes',
      to: '/tvet-notes',
      columns: tvetTrades.length
        ? [
            { heading: 'Trades', links: tvetTrades.slice(0, 12).map((trade) => ({ label: trade.name, to: `/tvet-notes?trade=${trade.id}` })) },
            { heading: 'Explore TVET', links: [{ label: 'All TVET notes', to: '/tvet-notes' }, { label: 'TVET past papers', to: '/past-papers?section=TVET' }, { label: 'TVET assessments', to: '/assessments?section=TVET' }] }
          ]
        : [{ heading: 'Explore TVET', links: [{ label: 'All TVET notes', to: '/tvet-notes' }, { label: 'TVET past papers', to: '/past-papers?section=TVET' }] }]
    },
    {
      label: 'Science Notes',
      to: '/science-notes',
      columns: science.length
        ? [
            { heading: 'Science subjects', links: science.map((subject) => ({ label: subject.name, to: `/science-notes?subject=${subject.id}` })) },
            { heading: 'Quick links', links: [{ label: 'All science notes', to: '/science-notes' }, { label: 'Science past papers', to: '/past-papers?section=SCIENCE' }] }
          ]
        : [{ heading: 'Science', links: [{ label: 'All science notes', to: '/science-notes' }] }]
    },
    {
      label: 'Primary Notes',
      to: '/primary-notes',
      columns: primary.length
        ? [
            { heading: 'Primary classes', links: primary.map((item) => ({ label: item.name, to: `/primary-notes?class=${item.id}` })) },
            { heading: 'Quick links', links: [{ label: 'All primary notes', to: '/primary-notes' }, { label: 'Primary past papers', to: '/past-papers?section=PRIMARY' }] }
          ]
        : [{ heading: 'Primary', links: [{ label: 'All primary notes', to: '/primary-notes' }] }]
    },
    {
      label: 'Secondary Notes',
      to: '/secondary-notes',
      columns: secondary.length
        ? [
            { heading: 'Secondary classes', links: secondary.map((item) => ({ label: item.name, to: `/secondary-notes?class=${item.id}` })) },
            { heading: 'Quick links', links: [{ label: 'All secondary notes', to: '/secondary-notes' }, { label: 'O-Level papers', to: '/past-papers?section=SECONDARY' }] }
          ]
        : [{ heading: 'Secondary', links: [{ label: 'All secondary notes', to: '/secondary-notes' }] }]
    },
    {
      label: 'TTC Resources',
      to: '/ttc-resources',
      columns: [
        { heading: 'Teacher training', links: ttcPrograms.map((program) => ({ label: program.name, to: `/ttc-resources?q=${encodeURIComponent(program.name)}` })) },
        { heading: 'Quick links', links: [{ label: 'All TTC resources', to: '/ttc-resources' }, { label: 'TTC past papers', to: '/past-papers?section=TTC' }, { label: 'Teaching practice', to: '/ttc-resources?q=Teaching%20Practice' }] }
      ]
    },
    {
      label: 'Past Papers & Exams',
      to: '/past-papers',
      columns: [
        { heading: 'Examination level', links: [{ label: 'Primary', to: '/past-papers?section=PRIMARY' }, { label: 'O-Level', to: `/past-papers?section=SECONDARY${oLevelClass ? `&class=${oLevelClass.id}` : ''}` }, { label: 'A-Level', to: '/past-papers?section=SECONDARY' }, { label: 'TVET', to: '/past-papers?section=TVET' }, { label: 'TTC', to: '/past-papers?section=TTC' }] },
        { heading: 'Paper types', links: [{ label: 'National examinations', to: '/past-papers?examType=National%20Examination' }, { label: 'Mock examinations', to: '/past-papers?examType=Mock%20Examination' }, { label: 'Marking guides', to: '/past-papers?sort=latest' }] }
      ]
    },
    { label: 'Assessments', to: '/assessments' },
    { label: 'Teaching Resources', to: '/teaching-resources' },
    { label: 'Announcements', to: '/announcements' },
    { label: 'Services', to: '/services' },
    { label: 'About Us', to: '/about' },
    { label: 'Contact Us', to: '/contact' }
  ];
}

function NavDropdown({ item, pathname }) {
  const location = useLocation();
  return (
    <div className={`nav-item ${item.columns ? 'has-dropdown' : ''}`}>
      <NavLink
        to={item.to}
        className={({ isActive }) => `nav-link ${isActive || pathname === item.to ? 'active' : ''}`}
      >
        {item.label}
        {item.columns && <ChevronDown size={12} className="nav-chevron" />}
      </NavLink>
      {item.columns && (
        <div className="nav-dropdown" role="menu">
          <div className="nav-dropdown-grid">
            {item.columns.map((column) => (
              <div key={column.heading} className="nav-dropdown-column">
                <span className="nav-dropdown-heading">{column.heading}</span>
                {column.links.map((link) => (
                  <Link
                    key={`${column.heading}-${link.to}-${link.label}`}
                    to={link.to}
                    className="nav-dropdown-link"
                    state={{ from: location.pathname }}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
          <a
            className="nav-dropdown-portfolio"
            href="https://nayishimantesamuel.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
          >
            <UserRound size={13} /> Visit NesaHub developer portfolio <ExternalLink size={12} />
          </a>
        </div>
      )}
    </div>
  );
}

export default function Header() {
  const { meta, settings } = useSite();
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const nav = buildNav(meta);
  const mobileRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const submitSearch = (event) => {
    event.preventDefault();
    const value = query.trim();
    if (value.length < 2) {
      navigate('/search');
      return;
    }
    navigate(`/search?q=${encodeURIComponent(value)}`);
  };

  return (
    <header className="site-header">
      <div className="flag-bar" aria-hidden="true">
        <span className="flag-blue" />
        <span className="flag-yellow" />
        <span className="flag-green" />
      </div>

      <div className="header-main container">
        <Logo />

        <form className="global-search" onSubmit={submitSearch} role="search">
          <Search size={18} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search books, notes, past papers…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search all educational resources"
          />
          <button type="submit" className="search-submit">Search</button>
        </form>

        <div className="header-utility">
          <span className="free-pill"><ShieldCheck size={14} /> Free access</span>
          <a
            className="visit-me-btn"
            href={settings.portfolioUrl || 'https://nayishimantesamuel.vercel.app'}
            target="_blank"
            rel="noopener noreferrer"
          >
            <UserRound size={14} /> Visit Me <ExternalLink size={12} />
          </a>
          <span className="header-note"><Sparkles size={14} /> No account needed</span>
        </div>

        <button
          type="button"
          className="mobile-toggle"
          aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <nav className="main-nav" aria-label="Main navigation">
        <div className="container nav-scroll">
          {nav.map((item) => <NavDropdown key={item.label} item={item} pathname={location.pathname} />)}
        </div>
      </nav>

      {mobileOpen && (
        <div className="mobile-nav" ref={mobileRef}>
          <form className="mobile-search" onSubmit={submitSearch} role="search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search the library…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search the library"
            />
            <button type="submit" aria-label="Submit search"><Search size={16} /></button>
          </form>
          <div className="mobile-nav-list">
            {nav.map((item) => (
              <div key={item.label} className="mobile-nav-group">
                <Link to={item.to} className="mobile-nav-link">
                  <BookOpen size={15} /> {item.label}
                </Link>
                {item.columns && (
                  <div className="mobile-subnav">
                    {item.columns.flatMap((column) => column.links).slice(0, 10).map((link) => (
                      <Link key={`${item.label}-${link.to}-${link.label}`} to={link.to}>
                        {link.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
