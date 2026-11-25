import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  BookOpen, ClipboardCheck, FileStack, FileText, Filter, Presentation,
  Search, SlidersHorizontal, Sparkles, X
} from 'lucide-react';
import api from '../services/api';
import { useSite } from '../context/SiteContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { ResourceGrid } from '../components/ResourceGrid';
import { ErrorState } from '../components/States';
import Pagination from '../components/Pagination';

const routeConfig = {
  '/books': {
    title: 'Educational Books', eyebrow: 'Book library', type: 'books',
    description: 'Browse books and textbooks across primary, secondary, TVET, science and teacher training.',
    showSection: true
  },
  '/notes': {
    title: 'All Educational Notes', eyebrow: 'Study notes', type: 'notes',
    description: 'Read and download notes for every level and subject in the Rwandan curriculum.',
    showSection: true
  },
  '/tvet-notes': {
    title: 'TVET Notes', eyebrow: 'Technical & vocational education', type: 'notes', section: 'TVET',
    description: 'Notes and practical learning resources for TVET trades and courses.',
    showTrades: true,
    tabs: [{ label: 'TVET notes', type: 'notes' }, { label: 'Assessments', type: 'assessments' }, { label: 'Past papers', type: 'past-papers' }]
  },
  '/science-notes': {
    title: 'Science Notes', eyebrow: 'Mathematics & sciences', type: 'notes', section: 'SCIENCE',
    description: 'Mathematics, physics, chemistry, biology and computer science notes for secondary learners.'
  },
  '/primary-notes': {
    title: 'Primary Notes', eyebrow: 'P1 – P6', type: 'notes', section: 'PRIMARY',
    description: 'Learning notes and materials for primary learners from P1 to P6.'
  },
  '/secondary-notes': {
    title: 'Secondary Notes', eyebrow: 'S1 – S6', type: 'notes', section: 'SECONDARY',
    description: 'Subject notes and revision materials for ordinary and advanced level learners.'
  },
  '/ttc-resources': {
    title: 'TTC Resources', eyebrow: 'Teacher Training Colleges', type: 'notes', section: 'TTC',
    description: 'Teacher training notes, professional studies, teaching practice resources, assessments and past papers.',
    showTrades: false,
    tabs: [{ label: 'TTC notes', type: 'notes' }, { label: 'Teaching materials', type: 'teaching-resources' }, { label: 'Past papers', type: 'past-papers' }]
  },
  '/past-papers': {
    title: 'Past Papers & Exams', eyebrow: 'Examination library', type: 'past-papers',
    description: 'Primary, O-Level, A-Level, TVET and TTC past papers, national and mock examinations, with marking guides where available.',
    showSection: true,
    showExamType: true
  },
  '/assessments': {
    title: 'Assessments & Exercises', eyebrow: 'Practice and revision', type: 'assessments',
    description: 'Exercises, tests, assignments, practical assessments and revision materials.',
    showSection: true,
    showAssessmentType: true
  },
  '/teaching-resources': {
    title: 'Teaching Resources', eyebrow: 'Resources for educators', type: 'teaching-resources',
    description: 'Lesson plans, schemes of work, teacher guides and curriculum documents.',
    showSection: true
  }
};

const assessmentTypes = ['Exercise', 'Test', 'Assignment', 'Revision', 'Practical Assessment'];
const examTypes = ['National Examination', 'Mock Examination', 'School Examination', 'TVET Examination', 'TTC Examination'];

export default function Library() {
  const location = useLocation();
  const config = routeConfig[location.pathname] || routeConfig['/notes'];
  const [params, setParams] = useSearchParams();
  const { meta } = useSite();
  const [data, setData] = useState({ items: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchInput, setSearchInput] = useState(params.get('q') || '');

  const activeType = params.get('type') || config.type;
  const fixedSection = config.section || '';
  const activeSection = fixedSection || params.get('section') || 'ALL';
  const page = Number(params.get('page') || 1);

  usePageMeta(config.title, config.description);

  const setParam = (key, value, resetPage = true) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'ALL') next.delete(key);
    else next.set(key, value);
    if (resetPage) next.delete('page');
    setParams(next, { replace: false });
  };

  const clearFilters = () => {
    const next = new URLSearchParams();
    const type = params.get('type');
    if (type) next.set('type', type);
    setSearchInput('');
    setParams(next);
  };

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/public/${activeType}`, {
        params: {
          q: params.get('q') || undefined,
          section: fixedSection || params.get('section') || undefined,
          classId: params.get('class') || undefined,
          subjectId: params.get('subject') || undefined,
          tradeId: params.get('trade') || undefined,
          categoryId: params.get('category') || undefined,
          examType: params.get('examType') || undefined,
          type: params.get('assessmentType') || undefined,
          year: params.get('year') || undefined,
          sort: params.get('sort') || undefined,
          page,
          limit: 12
        }
      });
      setData({ items: response.data.items || [], pagination: response.data.pagination });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load these resources.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSearchInput(params.get('q') || '');
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, params.toString()]);

  const classes = useMemo(() => {
    const levelMap = { PRIMARY: 'Primary', SECONDARY: 'Secondary', TVET: 'TVET', TTC: 'TTC' };
    const levelName = levelMap[activeSection];
    return (meta.classes || []).filter((item) => !levelName || item.educationLevel?.name === levelName);
  }, [meta.classes, activeSection]);

  const subjects = meta.subjects || [];
  const trades = meta.trades || [];
  const categories = (meta.categories || []).filter((item) => item.type === 'SECTION' || !item.type || item.type === 'GENERAL');
  const tabs = config.tabs || [];
  const hasFilters = ['q', 'section', 'class', 'subject', 'trade', 'category', 'year', 'examType', 'assessmentType', 'sort'].some((key) => params.get(key));
  const resultsLabel = loading ? 'Loading resources…' : `${data.pagination?.total || 0} resource${data.pagination?.total === 1 ? '' : 's'}`;

  const submitSearch = (event) => {
    event.preventDefault();
    setParam('q', searchInput.trim());
  };

  const changeTab = (type) => {
    const next = new URLSearchParams(params);
    next.set('type', type);
    next.delete('page');
    setParams(next);
  };

  return (
    <div className="library-page">
      <div className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link><span>/</span><span>{config.title}</span>
          </nav>
          <div className="page-hero-row">
            <div>
              <span className="eyebrow">{config.eyebrow}</span>
              <h1>{config.title}</h1>
              <p>{config.description}</p>
            </div>
            <div className="page-hero-icon" aria-hidden="true">
              {activeType === 'books' ? <BookOpen size={42} /> : activeType === 'past-papers' ? <FileStack size={42} /> : activeType === 'assessments' ? <ClipboardCheck size={42} /> : activeType === 'teaching-resources' ? <Presentation size={42} /> : <FileText size={42} />}
            </div>
          </div>
        </div>
      </div>

      <div className="container library-layout">
        <aside className="library-sidebar">
          <div className="sidebar-card">
            <h2><SlidersHorizontal size={16} /> Browse & refine</h2>
            {tabs.length > 0 && (
              <div className="sidebar-tabs">
                {tabs.map((tab) => (
                  <button
                    key={tab.type}
                    type="button"
                    className={activeType === tab.type ? 'active' : ''}
                    onClick={() => changeTab(tab.type)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
            <form className="sidebar-search" onSubmit={submitSearch}>
              <Search size={16} />
              <input
                type="search"
                placeholder="Search within this section…"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                aria-label="Search within this section"
              />
            </form>

            {config.showSection && (
              <label className="filter-field">
                <span>Education section</span>
                <select value={activeSection} onChange={(event) => setParam('section', event.target.value)}>
                  <option value="ALL">All sections</option>
                  <option value="PRIMARY">Primary</option>
                  <option value="SECONDARY">Secondary</option>
                  <option value="TVET">TVET</option>
                  <option value="TTC">TTC</option>
                  <option value="SCIENCE">Science</option>
                  <option value="GENERAL">General</option>
                </select>
              </label>
            )}

            <label className="filter-field">
              <span>Class / level</span>
              <select value={params.get('class') || ''} onChange={(event) => setParam('class', event.target.value)}>
                <option value="">All classes</option>
                {classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>

            <label className="filter-field">
              <span>Subject</span>
              <select value={params.get('subject') || ''} onChange={(event) => setParam('subject', event.target.value)}>
                <option value="">All subjects</option>
                {subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
              </select>
            </label>

            {(config.showTrades || activeSection === 'TVET') && (
              <label className="filter-field">
                <span>TVET trade</span>
                <select value={params.get('trade') || ''} onChange={(event) => setParam('trade', event.target.value)}>
                  <option value="">All trades</option>
                  {trades.map((trade) => <option key={trade.id} value={trade.id}>{trade.name}</option>)}
                </select>
              </label>
            )}

            {config.showExamType && (
              <label className="filter-field">
                <span>Examination type</span>
                <select value={params.get('examType') || ''} onChange={(event) => setParam('examType', event.target.value)}>
                  <option value="">All examination types</option>
                  {examTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
              </label>
            )}

            {config.showAssessmentType && (
              <label className="filter-field">
                <span>Assessment type</span>
                <select value={params.get('assessmentType') || ''} onChange={(event) => setParam('assessmentType', event.target.value)}>
                  <option value="">All assessment types</option>
                  {assessmentTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
              </label>
            )}

            <label className="filter-field">
              <span>Category</span>
              <select value={params.get('category') || ''} onChange={(event) => setParam('category', event.target.value)}>
                <option value="">All categories</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </label>

            <label className="filter-field">
              <span>Year</span>
              <input
                type="number"
                min="1990"
                max="2100"
                placeholder="e.g. 2025"
                value={params.get('year') || ''}
                onChange={(event) => setParam('year', event.target.value)}
              />
            </label>

            {hasFilters && (
              <button type="button" className="clear-filters" onClick={clearFilters}>
                <X size={13} /> Clear all filters
              </button>
            )}
          </div>

          <div className="sidebar-note">
            <Sparkles size={18} />
            <div>
              <strong>Free for everyone</strong>
              <p>Read online, download, comment and share without creating an account.</p>
            </div>
          </div>
        </aside>

        <section className="library-results" aria-live="polite">
          <div className="results-toolbar">
            <div>
              <span className="results-label"><Filter size={14} /> {resultsLabel}</span>
              {hasFilters && <span className="filtered-label">Filters applied</span>}
            </div>
            <label className="sort-control">
              <span>Sort by</span>
              <select value={params.get('sort') || 'latest'} onChange={(event) => setParam('sort', event.target.value)}>
                <option value="latest">Latest first</option>
                <option value="downloads">Most downloaded</option>
                <option value="views">Most viewed</option>
                <option value="title">Title A–Z</option>
                <option value="oldest">Oldest first</option>
              </select>
            </label>
          </div>

          {error ? (
            <ErrorState message={error} onRetry={load} />
          ) : (
            <>
              <ResourceGrid
                items={data.items}
                loading={loading}
                emptyTitle="No matching resources found"
                emptyDescription="Try a different class, subject or search term. The administrator may not have published resources for this filter yet."
                emptyAction="/books"
              />
              <Pagination pagination={data.pagination} onPageChange={(nextPage) => setParam('page', String(nextPage), false)} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
