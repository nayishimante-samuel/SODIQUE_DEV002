import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="not-found">
      <div className="not-found-card">
        <span className="not-found-number">404</span>
        <span className="not-found-icon"><BookOpen size={28} /></span>
        <h1>This page is not on the shelf.</h1>
        <p>The page may have moved, or the link may be incorrect. Search the library or return to the homepage.</p>
        <div className="not-found-actions">
          <Link to="/" className="btn btn-primary"><ArrowLeft size={15} /> Back home</Link>
          <Link to="/search" className="btn btn-outline"><Search size={15} /> Search the library</Link>
        </div>
      </div>
    </div>
  );
}
