import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Filter, Search as SearchIcon, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import api, { apiErrorMessage } from '../services/api';
import { useSite } from '../context/SiteContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { ResourceGrid } from '../components/ResourceGrid';
import { EmptyState, ErrorState, LoadingState } from '../components/States';

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const { meta } = useSite();
  const [query, setQuery] = useState(params.get('q') || '');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const activeQuery = params.get('q') || '';
  usePageMeta(activeQuery ? `Search: ${activeQuery}` : 'Search the library', 'Search books, notes, past papers, TVET and TTC resources across SAMUEL EDUCATION HUB.');

  const load = async () => {
    const q = params.get('q') || '';
    if (q.trim().length < 2) {
      setItems([]);
      setLoading(false);
      setSearched(false);
      return;
    }
    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const response = await api.get('/public/search', {
        params: {
          q,
          section: params.get('section') || undefined,
          classId: params.get('classId') || undefined,
          subjectId: params.get('subjectId') || undefined,
          tradeId: params.get('tradeId') || undefined,
          categoryId: params.get('categoryId') || undefined,
          year: params.get('year') || undefined,
          sort: params.get('sort') || undefined
        }
      });
      setItems(response.data.items || []);
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setQuery(params.get('q') || '');
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.toString()]);

  const submit = (event) => {
    event.preventDefault();
    const next = new URLSearchParams(params);
    if (query.trim()) next.set('q', query.trim());
    else next.delete('q');
    setParams(next);
  };

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  const clearAll = () => {
    setParams(activeQuery ? { q: activeQuery } : {});
    setQuery(activeQuery);
  };

  const hasFilters = ['section', 'classId', 'subjectId', 'tradeId', 'categoryId', 'year', 'sort'].some((key) => params.get(key));
  const classes = useMemo(() => {
    if (!params.get('section')) return meta.classes || [];
    const map = { PRIMARY: 'Primary', SECONDARY: 'Secondary', TVET: 'TVET', TTC: 'TTC' };
    return (meta.classes || []).filter((item) => item.educationLevel?.name === map[params.get('section')]);
  }, [meta.classes, params]);

  return (
    <div className="search-page">
      <div className="page-hero search-hero">
        <div className="container">
          <nav className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>Search</span></nav>
          <span className="eyebrow">Find knowledge</span>
          <h1>Search the whole library</h1>
          <p>Look across books, notes, past papers, assessments and teaching resources.</p>
          <form className="search-page-form" onSubmit={submit}>
            <SearchIcon size={20} />
            <input
              type="search"
              placeholder="Type a title, subject or topic…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search all resources"
            />
            <button type="submit" className="btn btn-primary">Search</button>
          </form>
        </div>
      </div>

      <div className="container search-layout">
        <aside className="search-filters">
          <h2><SlidersHorizontal size={16} /> Filter results</h2>
          <label className="filter-field">
            <span>Education section</span>
            <select value={params.get('section') || ''} onChange={(event) => setFilter('section', event.target.value)}>
              <option value="">All sections</option>
              <option value="PRIMARY">Primary</option>
              <option value="SECONDARY">Secondary</option>
              <option value="TVET">TVET</option>
              <option value="TTC">TTC</option>
              <option value="SCIENCE">Science</option>
            </select>
          </label>
          <label className="filter-field">
            <span>Class / level</span>
            <select value={params.get('classId') || ''} onChange={(event) => setFilter('classId', event.target.value)}>
              <option value="">All classes</option>
              {classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="filter-field">
            <span>Subject</span>
            <select value={params.get('subjectId') || ''} onChange={(event) => setFilter('subjectId', event.target.value)}>
              <option value="">All subjects</option>
              {(meta.subjects || []).map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
            </select>
          </label>
          <label className="filter-field">
            <span>TVET trade</span>
            <select value={params.get('tradeId') || ''} onChange={(event) => setFilter('tradeId', event.target.value)}>
              <option value="">All trades</option>
              {(meta.trades || []).map((trade) => <option key={trade.id} value={trade.id}>{trade.name}</option>)}
            </select>
          </label>
          <label className="filter-field">
            <span>Category</span>
            <select value={params.get('categoryId') || ''} onChange={(event) => setFilter('categoryId', event.target.value)}>
              <option value="">All categories</option>
              {(meta.categories || []).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
          <label className="filter-field">
            <span>Year</span>
            <input type="number" min="1990" max="2100" placeholder="e.g. 2025" value={params.get('year') || ''} onChange={(event) => setFilter('year', event.target.value)} />
          </label>
          {hasFilters && <button type="button" className="clear-filters" onClick={clearAll}><X size={13} /> Clear filters</button>}
          <div className="search-tip">
            <Sparkles size={16} />
            <p>Tip: search in Kinyarwanda or English. Try a subject like “Physics” or a trade like “Software Development”.</p>
          </div>
        </aside>

        <section className="search-results" aria-live="polite">
          <div className="results-toolbar">
            <span className="results-label">
              <Filter size={14} />
              {loading ? 'Searching…' : searched ? `${items.length} result${items.length === 1 ? '' : 's'}${activeQuery ? ` for “${activeQuery}”` : ''}` : 'Start your search'}
            </span>
            <label className="sort-control">
              <span>Sort by</span>
              <select value={params.get('sort') || 'latest'} onChange={(event) => setFilter('sort', event.target.value)}>
                <option value="latest">Latest first</option>
                <option value="downloads">Most downloaded</option>
                <option value="title">Title A–Z</option>
              </select>
            </label>
          </div>

          {error ? <ErrorState message={error} onRetry={load} /> : loading ? <LoadingState label="Searching across the library…" /> : !searched ? (
            <div className="search-prompt">
              <span><SearchIcon size={30} /></span>
              <h2>Find the right learning resource</h2>
              <p>Enter at least two characters to search the entire library, or browse a section directly.</p>
              <div className="search-quick-grid">
                <Link to="/tvet-notes">TVET Notes</Link>
                <Link to="/science-notes">Science Notes</Link>
                <Link to="/primary-notes">Primary Notes</Link>
                <Link to="/secondary-notes">Secondary Notes</Link>
                <Link to="/ttc-resources">TTC Resources</Link>
                <Link to="/past-papers">Past Papers</Link>
              </div>
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={SearchIcon}
              title="No matching resources"
              description="Try a shorter search term, remove some filters, or browse the library sections directly."
              action="/books"
              actionLabel="Browse books"
            />
          ) : (
            <ResourceGrid items={items} />
          )}
        </section>
      </div>
    </div>
  );
}
