import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.pages <= 1) return null;
  const { page, pages } = pagination;
  const numbers = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(pages, page + 2);
  for (let index = start; index <= end; index += 1) numbers.push(index);

  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        <ChevronLeft size={15} /> Previous
      </button>
      {start > 1 && <span className="page-ellipsis">…</span>}
      {numbers.map((number) => (
        <button
          type="button"
          key={number}
          className={number === page ? 'active' : ''}
          onClick={() => onPageChange(number)}
          aria-current={number === page ? 'page' : undefined}
        >
          {number}
        </button>
      ))}
      {end < pages && <span className="page-ellipsis">…</span>}
      <button type="button" disabled={page >= pages} onClick={() => onPageChange(page + 1)}>
        Next <ChevronRight size={15} />
      </button>
    </nav>
  );
}
