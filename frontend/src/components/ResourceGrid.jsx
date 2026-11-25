import { ResourceCard } from './ResourceCard';
import { EmptyState } from './States';
import { BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

export function SectionHeading({ eyebrow, title, description, link, linkLabel = 'View all' }) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {link && <Link to={link} className="text-link">{linkLabel} →</Link>}
    </div>
  );
}

export function ResourceGrid({ items = [], loading = false, emptyTitle, emptyDescription, emptyAction = '/books' }) {
  if (loading) {
    return (
      <div className="resource-grid" aria-label="Loading resources">
        {Array.from({ length: 8 }).map((_, index) => (
          <div className="resource-card skeleton-card" key={index}>
            <div className="skeleton skeleton-cover" />
            <div className="skeleton-copy">
              <span className="skeleton skeleton-line short" />
              <span className="skeleton skeleton-line" />
              <span className="skeleton skeleton-line" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!items.length) {
    return (
      <EmptyState
        icon={BookOpen}
        title={emptyTitle || 'No resources here yet'}
        description={emptyDescription || 'The administrator has not published resources in this section yet. Browse another part of the library in the meantime.'}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="resource-grid">
      {items.map((item, index) => <ResourceCard item={item} key={`${item.resourceType}-${item.id}`} index={index} />)}
    </div>
  );
}
