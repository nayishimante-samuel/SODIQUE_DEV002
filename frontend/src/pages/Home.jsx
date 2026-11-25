import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, BookOpen, ClipboardCheck, Download, FileStack, GraduationCap,
  Landmark, Library, LockKeyhole, Presentation, Search, ShieldCheck, Sparkles,
  Users, Wrench, Code2, Network, Zap, Hammer, Car, Utensils, Sprout, Flame,
  Droplets, Scissors, Megaphone, CalendarDays, Mail, ChevronRight, Globe2
} from 'lucide-react';
import api from '../services/api';
import { useSite } from '../context/SiteContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { ResourceGrid, SectionHeading } from '../components/ResourceGrid';
import { ErrorState, LoadingState } from '../components/States';
import { formatDate, truncate } from '../utils/resources';

const tradeIcons = [
  { match: /software|computer|ict/i, icon: Code2 },
  { match: /network/i, icon: Network },
  { match: /electrical/i, icon: Zap },
  { match: /construction|masonry/i, icon: Hammer },
  { match: /automotive|vehicle/i, icon: Car },
  { match: /hospitality|culinary|food/i, icon: Utensils },
  { match: /agriculture/i, icon: Sprout },
  { match: /weld/i, icon: Flame },
  { match: /plumb/i, icon: Droplets },
  { match: /tailor/i, icon: Scissors }
];

function TradeIcon({ name }) {
  const Icon = tradeIcons.find((entry) => entry.match.test(name))?.icon || Wrench;
  return <Icon size={20} />;
}

const serviceIcons = {
  BookOpen, GraduationCap, Users, Wrench, ClipboardCheck, FileStack,
  Presentation, Landmark, Globe2, Mail
};

function ServiceIcon({ name }) {
  const Icon = serviceIcons[name] || Sparkles;
  return <Icon size={21} />;
}

function Hero() {
  const navigate = useNavigate();
  const [term, setTerm] = useState('');
  const { meta } = useSite();

  const search = (event) => {
    event.preventDefault();
    navigate(`/search${term.trim().length >= 2 ? `?q=${encodeURIComponent(term.trim())}` : ''}`);
  };

  return (
    <section className="hero">
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="hero-eyebrow">
            <span className="flag-dots"><i /><i /><i /></span>
            Rwanda&apos;s educational digital library
          </div>
          <h1>Knowledge for every learner, <span>freely shared.</span></h1>
          <p className="hero-lede">
            Books, notes, TVET and TTC resources, past papers and teaching materials —
            all in one clean library for students and teachers across Rwanda.
          </p>
          <form className="hero-search" onSubmit={search} role="search">
            <Search size={20} />
            <input
              type="search"
              placeholder="What do you want to learn today?"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              aria-label="Search educational resources"
            />
            <button type="submit" className="btn btn-primary">Search library</button>
          </form>
          <div className="hero-quick-links">
            <span>Popular:</span>
            <Link to="/tvet-notes">TVET</Link>
            <Link to="/science-notes">Science</Link>
            <Link to="/primary-notes">Primary</Link>
            <Link to="/past-papers">Past papers</Link>
            <Link to="/ttc-resources">TTC</Link>
          </div>
          <div className="hero-trust">
            <span><ShieldCheck size={15} /> Always free</span>
            <span><LockKeyhole size={15} /> No account needed</span>
            <span><Download size={15} /> Download & share</span>
          </div>
        </div>

        <aside className="hero-panel" aria-label="Library quick access">
          <div className="hero-panel-top">
            <span className="hero-panel-badge"><Library size={15} /> Open library</span>
            <span className="hero-panel-globe"><Globe2 size={14} /> Rwanda</span>
          </div>
          <div className="hero-book-stack" aria-hidden="true">
            <div className="book-spine spine-blue"><span>TVET</span></div>
            <div className="book-spine spine-yellow"><span>SCI</span></div>
            <div className="book-spine spine-green"><span>TTC</span></div>
            <div className="book-spine spine-white"><span>SEH</span></div>
          </div>
          <div className="hero-panel-list">
            <Link to="/tvet-notes"><span className="panel-icon blue"><Wrench size={16} /></span><span><strong>TVET trades</strong><small>Practical skills & modules</small></span><ChevronRight size={15} /></Link>
            <Link to="/science-notes"><span className="panel-icon green"><Sparkles size={16} /></span><span><strong>Science subjects</strong><small>Maths, physics & more</small></span><ChevronRight size={15} /></Link>
            <Link to="/ttc-resources"><span className="panel-icon yellow"><GraduationCap size={16} /></span><span><strong>Teacher training</strong><small>TTC notes & practice</small></span><ChevronRight size={15} /></Link>
          </div>
          <div className="hero-panel-footer">
            <span>{(meta.trades?.length || 0) + (meta.subjects?.length || 0)} subject and trade areas</span>
            <span className="flag-line"><i /><i /><i /></span>
          </div>
        </aside>
      </div>
    </section>
  );
}

function TradeStrip({ trades }) {
  if (!trades.length) return null;
  return (
    <div className="trade-strip" aria-label="TVET trades">
      {trades.slice(0, 10).map((trade) => (
        <Link key={trade.id} to={`/tvet-notes?trade=${trade.id}`} className="trade-chip">
          <span><TradeIcon name={trade.name} /></span>
          {trade.name}
        </Link>
      ))}
      <Link to="/tvet-notes" className="trade-chip trade-all">All trades <ArrowRight size={14} /></Link>
    </div>
  );
}

function ProgramStrip({ programs }) {
  if (!programs.length) return null;
  return (
    <div className="program-strip" aria-label="TTC programme areas">
      {programs.slice(0, 9).map((program) => (
        <Link key={program.id} to={`/ttc-resources?q=${encodeURIComponent(program.name)}`} className="program-chip">
          {program.name}
        </Link>
      ))}
    </div>
  );
}

export default function Home() {
  const { meta, settings } = useSite();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  usePageMeta(settings.seoTitle || 'Home', settings.seoDescription);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/public/home');
      setData(response.data.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'The library could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return <><Hero /><div className="container page-block"><LoadingState /></div></>;
  }
  if (error) {
    return <><Hero /><div className="container page-block"><ErrorState message={error} onRetry={load} /></div></>;
  }

  return (
    <>
      <Hero />

      <section className="home-section section-light">
        <div className="container">
          <SectionHeading
            eyebrow="Start here"
            title="Featured books and latest notes"
            description="Carefully selected learning resources for study, revision and classroom use."
            link="/books"
          />
          <ResourceGrid
            items={data.featuredBooks}
            emptyTitle="No books published yet"
            emptyDescription="The administrator has not uploaded featured books yet. Explore notes and past papers while the library grows."
            emptyAction="/notes"
          />
          <div className="subsection-head">
            <h3>Latest notes</h3>
            <Link to="/notes" className="text-link">All notes <ArrowRight size={14} /></Link>
          </div>
          <ResourceGrid
            items={data.latestNotes}
            emptyTitle="No notes published yet"
            emptyDescription="New notes will appear here as soon as the administrator publishes them."
            emptyAction="/past-papers"
          />
        </div>
      </section>

      <section className="home-section">
        <div className="container">
          <SectionHeading
            eyebrow="Examinations"
            title="Past papers and examinations"
            description="Primary, secondary, TVET and TTC examination papers, with marking guides where available."
            link="/past-papers"
          />
          <ResourceGrid
            items={data.pastPapers}
            emptyTitle="No past papers published yet"
            emptyDescription="Past papers and marking guides will be added here by the administrator."
            emptyAction="/assessments"
          />
        </div>
      </section>

      <section className="home-section section-light">
        <div className="container">
          <SectionHeading
            eyebrow="Technical & vocational"
            title="TVET notes and trades"
            description="Build practical skills through trade notes, modules and assessments."
            link="/tvet-notes"
          />
          <TradeStrip trades={meta.trades || []} />
          <ResourceGrid
            items={data.tvet}
            emptyTitle="No TVET notes published yet"
            emptyDescription="Choose a trade above to explore, or check back as new practical resources are published."
            emptyAction="/past-papers?section=TVET"
          />
        </div>
      </section>

      <section className="home-section">
        <div className="container">
          <SectionHeading
            eyebrow="Mathematics & sciences"
            title="Science notes"
            description="Clear explanations across mathematics, physics, chemistry, biology and computer science."
            link="/science-notes"
          />
          <ResourceGrid
            items={data.science}
            emptyTitle="No science notes published yet"
            emptyDescription="Science notes will appear here soon. You can explore other subjects in the library now."
            emptyAction="/secondary-notes"
          />
        </div>
      </section>

      <section className="home-section section-light">
        <div className="container">
          <SectionHeading
            eyebrow="Foundation learning"
            title="Primary notes"
            description="Friendly, age-appropriate materials from P1 to P6 for learners and teachers."
            link="/primary-notes"
          />
          <ResourceGrid
            items={data.primary}
            emptyTitle="No primary notes published yet"
            emptyDescription="Primary resources for P1 to P6 will be published here."
            emptyAction="/past-papers?section=PRIMARY"
          />
        </div>
      </section>

      <section className="home-section">
        <div className="container">
          <SectionHeading
            eyebrow="S1 to S6"
            title="Secondary notes"
            description="Subject notes, revision materials and examination preparation for secondary learners."
            link="/secondary-notes"
          />
          <ResourceGrid
            items={data.secondary}
            emptyTitle="No secondary notes published yet"
            emptyDescription="Notes for S1 to S6 will appear here once published."
            emptyAction="/past-papers?section=SECONDARY"
          />
        </div>
      </section>

      <section className="home-section section-light">
        <div className="container">
          <SectionHeading
            eyebrow="For future teachers"
            title="TTC resources"
            description="Teacher training materials, professional studies, lesson planning and teaching practice."
            link="/ttc-resources"
          />
          <ProgramStrip programs={meta.ttcPrograms || []} />
          <ResourceGrid
            items={[...(data.ttc?.notes || []), ...(data.ttc?.papers || [])]}
            emptyTitle="No TTC resources published yet"
            emptyDescription="TTC notes, papers and teaching practice resources will be listed here."
            emptyAction="/teaching-resources"
          />
          {data.ttcInstitutions?.length > 0 && (
            <div className="institution-row">
              {data.ttcInstitutions.map((institution) => (
                <div className="institution-card" key={institution.id}>
                  <Landmark size={18} />
                  <div><strong>{institution.name}</strong><span>{institution.location || 'Rwanda'}</span></div>
                  {institution.website && <a href={institution.website} target="_blank" rel="noreferrer">Website</a>}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="home-section">
        <div className="container">
          <SectionHeading
            eyebrow="Practice & revision"
            title="Assessments and exercises"
            description="Exercises, tests, assignments and revision materials to check understanding."
            link="/assessments"
          />
          <ResourceGrid
            items={data.assessments}
            emptyTitle="No assessments published yet"
            emptyDescription="Practice exercises and revision assessments will be published here."
            emptyAction="/past-papers"
          />
        </div>
      </section>

      <section className="home-section section-light">
        <div className="container">
          <SectionHeading
            eyebrow="For educators"
            title="Teaching resources"
            description="Lesson plans, schemes of work, teacher guides and curriculum documents."
            link="/teaching-resources"
          />
          <ResourceGrid
            items={data.teachingResources}
            emptyTitle="No teaching resources published yet"
            emptyDescription="Lesson plans and teacher guides will appear here once published."
            emptyAction="/ttc-resources"
          />
        </div>
      </section>

      <section className="home-section">
        <div className="container">
          <SectionHeading
            eyebrow="From the library desk"
            title="Latest announcements"
            description="Important updates, new resources and examination notices."
            link="/announcements"
          />
          {data.announcements?.length ? (
            <div className="announcement-grid">
              {data.announcements.map((announcement) => (
                <article className="announcement-card" key={announcement.id}>
                  <div className="announcement-date">
                    <span>{new Date(announcement.publishedAt).getDate()}</span>
                    <small>{new Date(announcement.publishedAt).toLocaleString('en', { month: 'short' })}</small>
                  </div>
                  <div className="announcement-body">
                    <span className="announcement-tag"><Megaphone size={12} /> Announcement</span>
                    <h3><Link to={`/announcements/${announcement.slug || announcement.id}`}>{announcement.title}</Link></h3>
                    <p>{truncate(announcement.excerpt || announcement.content, 150)}</p>
                    <div className="announcement-footer">
                      <span><CalendarDays size={13} /> {formatDate(announcement.publishedAt)}</span>
                      <Link to={`/announcements/${announcement.slug || announcement.id}`}>Read more <ArrowRight size={13} /></Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state compact-empty">
              <span className="empty-icon"><Megaphone size={24} /></span>
              <h3>No announcements yet</h3>
              <p>Official updates from the library will appear here.</p>
            </div>
          )}
        </div>
      </section>

      <section className="home-section section-light">
        <div className="container">
          <SectionHeading
            eyebrow="Support for learning"
            title="Educational services"
            description="Useful academic services available through SAMUEL EDUCATION HUB."
            link="/services"
          />
          {data.services?.length ? (
            <div className="service-grid">
              {data.services.map((service) => (
                <article className="service-card" key={service.id}>
                  <span className="service-icon"><ServiceIcon name={service.icon} /></span>
                  <h3>{service.title}</h3>
                  <p>{truncate(service.description, 130)}</p>
                  <Link to="/services">Learn more <ArrowRight size={13} /></Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state compact-empty">
              <span className="empty-icon"><Sparkles size={24} /></span>
              <h3>Services will be listed here</h3>
              <p>You can still contact the library team for help finding educational resources.</p>
              <Link to="/contact" className="btn btn-outline btn-sm">Contact us</Link>
            </div>
          )}
        </div>
      </section>

      <section className="related-band">
        <div className="container related-band-inner">
          <div>
            <span className="eyebrow">Keep discovering</span>
            <h2>Related content in the library</h2>
          </div>
          <div className="related-links">
            <Link to="/books?sort=downloads"><BookOpen size={15} /> Popular books</Link>
            <Link to="/notes?sort=latest"><Sparkles size={15} /> Latest notes</Link>
            <Link to="/past-papers"><FileStack size={15} /> Past papers</Link>
            <Link to="/assessments"><ClipboardCheck size={15} /> Assessments</Link>
            <Link to="/teaching-resources"><Presentation size={15} /> Teaching resources</Link>
          </div>
        </div>
      </section>
    </>
  );
}
