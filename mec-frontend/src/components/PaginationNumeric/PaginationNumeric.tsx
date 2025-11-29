import React from 'react';

type Item = number | '...';

type Props = {
  totalPages: number;
  currentPage: number; // zero-based
  onPageChange: (page: number) => void; // zero-based
  windowSize?: number; // pages around current
};

function buildPagination(totalPages: number, current: number, windowSize: number): Item[] {
  const pages: Item[] = [];
  if (totalPages <= windowSize * 2 + 5) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
    return pages;
  }

  pages.push(1);
  const start = Math.max(2, current + 1 - windowSize);
  const end = Math.min(totalPages - 1, current + 1 + windowSize);
  if (start > 2) pages.push('...');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < totalPages - 1) pages.push('...');
  pages.push(totalPages);
  return pages;
}

const PaginationNumeric: React.FC<Props> = ({ totalPages, currentPage, onPageChange, windowSize = 2 }) => {
  if (!totalPages || totalPages <= 1) return null;

  // debug log to help identify why pagination may not appear
  try {
    // eslint-disable-next-line no-console
    console.debug('[PaginationNumeric] render', { totalPages, currentPage, windowSize });
  } catch (e) {
    // ignore
  }

  const items = buildPagination(totalPages, currentPage, windowSize);

  return (
    <nav aria-label="Paginação">
      <ul className="pagination mb-0">
        {items.map((it, idx) => {
          if (it === '...') {
            return (
              <li key={`dots-${idx}`} className="page-item disabled">
                <span className="page-link" aria-hidden="true">&hellip;</span>
              </li>
            );
          }
          const pageNumber = it as number;
          const zeroBased = pageNumber - 1;
          const isActive = zeroBased === currentPage;
          return (
            <li key={pageNumber} className={`page-item ${isActive ? 'active' : ''}`}>
              <button
                className="page-link"
                onClick={() => onPageChange(zeroBased)}
                aria-label={`Ir para página ${pageNumber}`}
                aria-current={isActive ? 'page' : undefined}
              >
                {pageNumber}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default PaginationNumeric;
