interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  disabled = false,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const getPageNumbers = (): (number | '...')[] => {
    const pages: (number | '...')[] = [];
    const delta = 1;

    const left = Math.max(2, currentPage - delta);
    const right = Math.min(totalPages - 1, currentPage + delta);

    pages.push(1);

    if (left > 2) {
      pages.push('...');
    }

    for (let i = left; i <= right; i++) {
      pages.push(i);
    }

    if (right < totalPages - 1) {
      pages.push('...');
    }

    if (totalPages > 1) {
      pages.push(totalPages);
    }

    return pages;
  };

  const pages = getPageNumbers();

  return (
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pt-3 border-top">
      <div className="text-muted small">
        Страница <span className="fw-semibold text-dark">{currentPage}</span> из{' '}
        <span className="fw-semibold text-dark">{totalPages}</span>
      </div>

      <nav aria-label="Навигация по страницам">
        <div className="d-flex align-items-center gap-1">
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary px-2"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={disabled || currentPage <= 1}
            title="Предыдущая страница"
          >
            <i className="bi bi-chevron-left"></i>
          </button>

          {pages.map((page, index) =>
            page === '...' ? (
              <span key={`ellipsis-${index}`} className="px-2 text-muted small user-select-none">
                ...
              </span>
            ) : (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                disabled={disabled}
                className={`btn btn-sm px-2.5 ${
                  page === currentPage
                    ? 'btn-success fw-semibold'
                    : 'btn-outline-secondary border-0'
                }`}
                style={{ minWidth: '32px' }}
              >
                {page}
              </button>
            )
          )}

          <button
            type="button"
            className="btn btn-sm btn-outline-secondary px-2"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={disabled || currentPage >= totalPages}
            title="Следующая страница"
          >
            <i className="bi bi-chevron-right"></i>
          </button>
        </div>
      </nav>
    </div>
  );
}
