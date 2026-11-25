import { Link } from 'react-router-dom';
import {
  BookOpen, CheckCircle2, Download, GraduationCap, HeartHandshake, Library,
  MessageSquare, ShieldCheck, Sparkles, Users, Wrench, FileStack, Presentation
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePageMeta } from '../hooks/usePageMeta';

export default function About() {
  const { settings } = useSite();
  usePageMeta('About Us', settings.seoDescription || 'About SAMUEL EDUCATION HUB and its founder Nayishimante Samuel.');

  const offer = [
    { icon: BookOpen, title: 'Books & notes', text: 'A growing library of curriculum-aligned learning materials.' },
    { icon: Wrench, title: 'TVET trades', text: 'Practical resources for technical and vocational skills.' },
    { icon: FileStack, title: 'Past papers', text: 'Examination practice with marking guides where available.' },
    { icon: GraduationCap, title: 'TTC resources', text: 'Support for teacher trainees, tutors and teaching practice.' },
    { icon: Presentation, title: 'Teaching tools', text: 'Lesson plans, schemes of work and teacher guides.' },
    { icon: Download, title: 'Open downloads', text: 'Read and download freely — no account required.' }
  ];

  return (
    <div className="about-page">
      <div className="page-hero about-hero">
        <div className="container about-hero-grid">
          <div>
            <nav className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>About us</span></nav>
            <span className="eyebrow">Our story</span>
            <h1>Education should be open to everyone.</h1>
            <p>
              SAMUEL EDUCATION HUB is a Rwanda-focused digital library built to remove barriers
              between learners and quality educational resources. It brings books, notes, past papers,
              TVET materials and teacher training resources into one simple, welcoming place.
            </p>
            <div className="about-hero-actions">
              <Link to="/books" className="btn btn-primary"><Library size={16} /> Explore the library</Link>
              <Link to="/contact" className="btn btn-outline"><MessageSquare size={16} /> Contact us</Link>
            </div>
          </div>
          <div className="founder-card">
            <div className="founder-monogram">NS</div>
            <span className="eyebrow">Founder & developer</span>
            <h2>{settings.founder || 'Nayishimante Samuel'}</h2>
            <p>
              Samuel created this platform with a simple belief: every student and teacher in Rwanda
              deserves convenient access to trustworthy learning materials.
            </p>
            <div className="founder-meta">
              <span><ShieldCheck size={14} /> Kigali, Rwanda</span>
              <span><GraduationCap size={14} /> Education technology</span>
            </div>
          </div>
        </div>
      </div>

      <section className="about-values container page-block">
        <div className="about-section-head">
          <span className="eyebrow">What guides us</span>
          <h2>Mission, vision and values</h2>
        </div>
        <div className="value-grid">
          <article className="value-card">
            <span><Sparkles size={21} /></span>
            <h3>Our mission</h3>
            <p>{settings.mission || 'To make quality educational resources freely accessible to every learner and teacher in Rwanda.'}</p>
          </article>
          <article className="value-card">
            <span><GraduationCap size={21} /></span>
            <h3>Our vision</h3>
            <p>{settings.vision || 'A Rwanda where every learner can discover the right knowledge, build skills and create a successful future.'}</p>
          </article>
          <article className="value-card">
            <span><HeartHandshake size={21} /></span>
            <h3>Our promise</h3>
            <p>Free public access, careful moderation and a calm library experience designed around learning — not advertising.</p>
          </article>
        </div>
      </section>

      <section className="section-light page-block">
        <div className="container">
          <div className="about-section-head">
            <span className="eyebrow">Inside the hub</span>
            <h2>What you can find here</h2>
            <p>Resources are organised by education section, subject, class, trade and resource type.</p>
          </div>
          <div className="offer-grid">
            {offer.map(({ icon: Icon, title, text }) => (
              <div className="offer-card" key={title}>
                <span><Icon size={20} /></span>
                <div><h3>{title}</h3><p>{text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container page-block about-access">
        <div className="about-access-copy">
          <span className="eyebrow">Built for everyone</span>
          <h2>No registration. No barriers. Just learning.</h2>
          <p>
            Visitors can browse, read online, download, share and comment without creating an account.
            Comments pass through moderation so the library remains useful and respectful.
            Only the authorised administrator can publish or change content.
          </p>
          <ul>
            <li><CheckCircle2 size={16} /> Open access for students, teachers and institutions</li>
            <li><CheckCircle2 size={16} /> Free reading, downloads and sharing</li>
            <li><CheckCircle2 size={16} /> Secure, administrator-controlled content</li>
            <li><CheckCircle2 size={16} /> Organised around the Rwandan education system</li>
          </ul>
          <Link to="/contact" className="btn btn-outline"><Users size={16} /> Get in touch</Link>
        </div>
        <div className="about-access-panel">
          <div className="access-flag"><i /><i /><i /></div>
          <strong>Your Knowledge.<br />Your Future.<br />Your Success.</strong>
          <span>— SAMUEL EDUCATION HUB</span>
        </div>
      </section>
    </div>
  );
}
