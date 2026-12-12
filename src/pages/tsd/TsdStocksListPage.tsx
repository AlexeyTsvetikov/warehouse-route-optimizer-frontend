import { useStocksList } from '../../hooks/useStocksList';
import { Pagination } from '../../components/Pagination';
import { LOCATION_TYPE_LABELS } from '../../types/location';

export function TsdStocksListPage() {
  const {
    stocks,
    locations,
    totalPages,
    loading,
    error: errorMessage,
    hasActiveFilters,
    currentPage,
    appliedFilter,
    searchInput,
    setSearchInput,
    handlePageChange,
    handleSearchSubmit,
    handleFilterChange,
    handleReset,
  } = useStocksList({ pageSize: 20 });

  const locationTypeByCode = Object.fromEntries(
    locations.map((loc) => [loc.code, LOCATION_TYPE_LABELS[loc.type] ?? loc.type])
  );

  return (
    <div
      className="card card-custom"
      style={{ minHeight: '75vh', display: 'flex', flexDirection: 'column' }}
    >
      <div className="p-3 border-bottom d-flex justify-content-between align-items-center">
        <h1 className="h5 mb-0 text-dark fw-bold d-flex align-items-center gap-2">
          <i className="bi-table text-success"></i>
          <span>Запасы</span>
        </h1>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleReset}
            className="btn btn-sm btn-light border text-secondary d-inline-flex align-items-center gap-1"
            disabled={loading}
          >
            <i className="bi bi-arrow-counterclockwise"></i>
            <span>Сбросить фильтры</span>
          </button>
        )}
      </div>

      <div className="p-3 border-bottom bg-light-subtle">
        {errorMessage && <div className="alert alert-danger py-2 mb-2">{errorMessage}</div>}

        <select
          className="form-select mb-2"
          value={appliedFilter}
          onChange={(e) => handleFilterChange(e.target.value)}
          disabled={loading}
          aria-label="Фильтр по локации"
        >
          <option value="">Все локации</option>
          {locations.map((loc) => (
            <option key={loc.id} value={loc.code}>
              {loc.code}
            </option>
          ))}
        </select>

        <form onSubmit={handleSearchSubmit}>
          <div className="input-group">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="form-control"
              placeholder="Поиск по артикулу (SKU)..."
              aria-label="Поиск по артикулу"
            />
            <button
              type="submit"
              className="btn btn-light border text-secondary px-3"
              disabled={loading}
              title="Найти"
            >
              <i className="bi bi-search"></i>
            </button>
          </div>
        </form>
      </div>

      <div className="p-3 overflow-auto" style={{ flex: 1 }}>
        {loading ? (
          <div className="text-center text-muted py-5">Загрузка...</div>
        ) : stocks.length === 0 ? (
          <div className="text-center text-muted py-5">
            <i className="bi bi-inbox fs-1 d-block mb-2"></i>
            <div>Ничего не найдено</div>
          </div>
        ) : (
          stocks.map((s) => (
            <div key={s.id} className="mb-2 rounded-3 p-3 border shadow-sm bg-white">
              <div className="d-flex align-items-center">
                <div className="bg-light rounded-2 p-2 me-3 text-secondary">
                  <i className="bi bi-box-seam fs-4"></i>
                </div>

                <div className="flex-grow-1 min-w-0">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div className="min-w-0">
                      <strong className="text-dark d-block text-truncate">{s.productSku}</strong>
                      <small className="text-muted d-flex align-items-center gap-1 mt-1 text-truncate">
                        <i className="bi bi-geo-alt flex-shrink-0"></i>
                        <span className="text-truncate">
                          {s.locationCode}
                          {locationTypeByCode[s.locationCode]
                            ? ` • ${locationTypeByCode[s.locationCode]}`
                            : ''}
                        </span>
                      </small>
                    </div>

                    <div className="text-end text-nowrap">
                      <div className="lh-1">
                        <span className="fs-6 fw-bold text-dark">{s.quantity}</span>
                        <small className="text-muted ms-1">шт.</small>
                      </div>
                      <small className="text-muted d-block mt-1">
                        Резерв:{' '}
                        <span
                          className={
                            s.reservedQuantity > 0
                              ? 'text-warning-emphasis fw-semibold'
                              : 'text-muted'
                          }
                        >
                          {s.reservedQuantity}
                        </span>{' '}
                        •{' '}
                        <span
                          className={
                            s.availableQuantity > 0
                              ? 'text-success fw-semibold'
                              : 'text-danger fw-semibold'
                          }
                        >
                          Доступно: {s.availableQuantity}
                        </span>
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="px-3 pb-3 border-top pt-2">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            disabled={loading}
          />
        </div>
      )}
    </div>
  );
}
