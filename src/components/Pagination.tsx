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

    return (
        <div className="d-flex justify-content-between align-items-center mt-4">
            {currentPage > 1 ? (
                <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={disabled}
                >
                    <i className="bi bi-arrow-left me-1"></i> Назад
                </button>
            ) : (
                <div />
            )}

            <span className="pagination-text">
                <i className="bi bi-layout-text-window me-1"></i> Страница{' '}
                <strong>{currentPage}</strong> из <strong>{totalPages}</strong>
            </span>

            {currentPage < totalPages ? (
                <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={disabled}
                >
                    Вперёд <i className="bi bi-arrow-right ms-1"></i>
                </button>
            ) : (
                <div />
            )}
        </div>
    );
}
