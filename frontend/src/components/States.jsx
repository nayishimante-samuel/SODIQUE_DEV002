import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { LoaderCircle, AlertCircle, RefreshCw } from 'lucide-react';

export function LoadingState({ label = 'Loading the library…', inline = false }) {
  return (
    <div className={inline ? 'loading-inline' : 'loading-state'} role="status">
      <LoaderCircle size={24} className="spin" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="error-state" role="alert">
      <AlertCircle size={24} />
      <div>
        <strong>We could not load this content.</strong>
        <p>{message || 'Please check your connection and try again.'}</p>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
          <RefreshCw size={14} /> Retry
        </button>
      )}
    </div>
  );
}

export function Modal({ open, title, children, onClose, wide = false }) {
  if (!open) return null;
  return createPortal(
    <div className="modal-overlay" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose?.();
    }}>
      <div className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close dialog">×</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>,
    document.body
  );
}

export function EmptyState({ icon: Icon, title, description, action, actionLabel = 'Explore resources' }) {
  return (
    <div className="empty-state">
      {Icon && <span className="empty-icon"><Icon size={26} /></span>}
      <h3>{title}</h3>
      <p>{description}</p>
      {action && <Link to={action} className="btn btn-outline btn-sm">{actionLabel}</Link>}
    </div>
  );
}
