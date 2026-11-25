import { useState } from 'react';
import { Check, Copy, Facebook, MessageCircle, Share2 } from 'lucide-react';

export default function ShareButtons({ item, compact = false }) {
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState('');
  const url = typeof window !== 'undefined' ? window.location.href : '';
  const text = `${item?.title || 'Educational resource'} — SAMUEL EDUCATION HUB`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setNotice('Link copied.');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setNotice('Could not copy the link. Please copy it from the address bar.');
    }
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: text, text: item?.description || text, url });
      } catch {
        // User cancelled the native share sheet.
      }
    } else {
      await copy();
    }
  };

  return (
    <div className={`share-buttons ${compact ? 'share-compact' : ''}`}>
      <span className="share-label"><Share2 size={15} /> Share</span>
      <a
        className="share-btn whatsapp"
        href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
      >
        <MessageCircle size={15} /> WhatsApp
      </a>
      <a
        className="share-btn facebook"
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on Facebook"
      >
        <Facebook size={15} /> Facebook
      </a>
      <button type="button" className="share-btn" onClick={copy}>
        {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? 'Copied' : 'Copy link'}
      </button>
      <button type="button" className="share-btn native" onClick={nativeShare}>
        <Share2 size={15} /> More
      </button>
      {notice && <span className="share-notice" role="status">{notice}</span>}
    </div>
  );
}
