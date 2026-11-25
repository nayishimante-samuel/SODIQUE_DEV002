import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, ScrollText } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePageMeta } from '../hooks/usePageMeta';

const defaults = {
  privacy: {
    title: 'Privacy Policy',
    intro: 'SAMUEL EDUCATION HUB respects the privacy of every visitor. This policy explains what information the library collects and how it is used.',
    sections: [
      ['Information we collect', 'You can browse, read, download and share resources without creating an account. If you submit a comment or contact message, we collect the name (optional for comments), email address, message content and basic technical information needed to protect the service from spam and abuse.'],
      ['How information is used', 'Contact details are used only to respond to your message. Comments are used to support discussion around educational resources and are reviewed by the administrator before publication. Download statistics are recorded in aggregate to help improve the library.'],
      ['Cookies and security', 'The public library does not require an account. The administrator dashboard uses a secure, HTTP-only authentication cookie and a security token to protect administrative actions. No administrator credential is stored in public browser code.'],
      ['Your choices', 'You may contact the library to ask about, correct or remove personal information you have submitted. Comments that are not approved are not displayed publicly.'],
      ['Contact', 'For privacy questions, use the contact page or email the library using the contact details displayed in the footer.']
    ]
  },
  terms: {
    title: 'Terms of Use',
    intro: 'By using SAMUEL EDUCATION HUB you agree to use the library responsibly and respectfully. These terms apply to all visitors.',
    sections: [
      ['Educational use', 'Resources are provided for learning, revision and teaching support. You may read, download and share resources for educational purposes. Do not sell library content or claim it as your own where authorship or source is identified.'],
      ['Comments and reports', 'Comments must be relevant, respectful and free from spam, abuse, personal data or unlawful content. The administrator may approve, hide or delete any comment. Visitors may report inappropriate comments.'],
      ['Downloads and availability', 'The library aims to keep resources available, but files may occasionally be unavailable because of maintenance, storage or copyright review. Download statistics are recorded automatically.'],
      ['Intellectual property', 'Rights in uploaded documents remain with their respective authors or institutions. If you believe a resource infringes your rights, contact the library with the resource title and supporting details.'],
      ['Changes to the library', 'Content and these terms may be updated as the library grows. Continued use of the website means you accept the current terms.']
    ]
  }
};

export default function StaticPage({ type }) {
  const { settings } = useSite();
  const data = defaults[type] || defaults.privacy;
  const customContent = type === 'privacy' ? settings.privacyPolicy : settings.termsOfUse;
  usePageMeta(data.title, data.intro);

  return (
    <div className="legal-page">
      <div className="page-hero">
        <div className="container">
          <nav className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>{data.title}</span></nav>
          <span className="eyebrow"><ScrollText size={14} /> Library information</span>
          <h1>{data.title}</h1>
          <p>{data.intro}</p>
        </div>
      </div>
      <div className="container legal-content page-block">
        <div className="legal-notice"><ShieldCheck size={18} /><span>This page applies to the public SAMUEL EDUCATION HUB library and its secure administrator area.</span></div>
        {customContent ? (
          <div className="rich-content" dangerouslySetInnerHTML={{ __html: customContent }} />
        ) : (
          data.sections.map(([title, text]) => (
            <section key={title}>
              <h2>{title}</h2>
              <p>{text}</p>
            </section>
          ))
        )}
        <div className="legal-footer">
          <Link to="/" className="btn btn-outline"><ArrowLeft size={15} /> Back to the library</Link>
          <Link to="/contact" className="btn btn-primary">Contact the library</Link>
        </div>
      </div>
    </div>
  );
}
