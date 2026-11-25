import { useState } from 'react';
import { Heart } from 'lucide-react';
import { isLikedLocally, setLikedLocally } from '../utils/visitor';
import { toggleResourceLike } from '../hooks/useWatchTracker';

export default function LikeButton({ item, className = '', showCount = true, label = false }) {
  const [liked, setLiked] = useState(() => Boolean(item.liked) || isLikedLocally(item.resourceType, item.id));
  const [count, setCount] = useState(Number(item.likeCount) || 0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const like = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await toggleResourceLike(item);
      setLiked(result.liked);
      setCount(result.likeCount);
      setLikedLocally(item.resourceType, item.id, result.liked);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not update like.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      className={`like-button ${liked ? 'liked' : ''} ${className}`}
      onClick={like}
      disabled={busy}
      aria-pressed={liked}
      aria-label={liked ? 'Unlike this resource' : 'Like this resource'}
      title={error || (liked ? 'Unlike' : 'Like')}
    >
      <Heart size={15} fill={liked ? 'currentColor' : 'none'} />
      {showCount && <span>{count}</span>}
      {label && <span className="like-label">{liked ? 'Liked' : 'Like'}</span>}
    </button>
  );
}
