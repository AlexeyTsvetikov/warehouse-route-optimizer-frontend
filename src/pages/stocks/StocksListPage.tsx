import { useStocksList } from '../../hooks/useStocksList';
import { SortableHeader } from '../../components/SortableHeader';
import { Pagination } from '../../components/Pagination';
import { formatDateTime } from '../orders/OrdersListPage';

export function StocksListPage() {
  const {
    stocks,
    locations,
    totalPages,
    loading,
    error,
    hasActiveFilters,
    currentPage,
    appliedFilter: appliedLocation,
    appliedSort,
    appliedOrder,
    searchInput,
    setSearchInput,
    handlePageChange,
    handleSearchSubmit,
    handleFilterChange: handleLocationChange,
    handleSort,
    handleReset,
  } = useStocksList({
    pageSize: 10,
    defaultSortField: 'id',
    defaultSortOrder: 'ASC',
  });

  return (
    <div className="container py-3">
      <div className="card card-custom p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 mb-3 border-bottom">
          <h1 className="h4 mb-0 fw-bold d-flex align-items-center gap-2">
            <i className="bi bi-table text-success fs-5"></i>
            <span>Запасы</span>
          </h1>
        </div>

        {error && <div className="alert alert-danger mb-3">{error}</div>}

        <div className="row g-2 mb-4 align-items-stretch">
          <div className="col-12 col-md-4 col-lg-3">
            <select
              aria-label="Фильтр по локации"
              className="form-select h-100"
              value={appliedLocation}
              onChange={(e) => handleLocationChange(e.target.value)}
              disabled={loading}
            >
              <option value="">Все локации</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.code}>
                  {loc.code}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md">
            <form onSubmit={handleSearchSubmit} className="d-flex gap-2 h-100">
              <div className="input-group">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="form-control"
                  placeholder="Поиск по артикулу..."
                  aria-label="Поиск по артикулу"
                />
                <button
                  type="submit"
                  className="btn btn-light border text-secondary px-3"
                  title="Найти"
                  disabled={loading}
                >
                  <i className="bi bi-search"></i>
                </button>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="btn btn-light border text-secondary text-nowrap d-inline-flex align-items-center gap-2 px-3"
                  disabled={loading}
                >
                  <i className="bi bi-arrow-counterclockwise"></i>
                  <span>Сбросить фильтры</span>
                </button>
              )}
            </form>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-3">
            <thead className="table-light">
              <tr>
                <SortableHeader
                  label="Артикул"
                  field="product.sku"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '18%' }}
                />
                <SortableHeader
                  label="Локация"
                  field="location.code"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '16%' }}
                />
                <SortableHeader
                  label="Количество"
                  field="quantity"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  className="text-end"
                  style={{ width: '15%' }}
                />
                <SortableHeader
                  label="Резерв"
                  field="reservedQuantity"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  className="text-end"
                  style={{ width: '14%' }}
                />
                <th className="text-end" style={{ width: '15%' }}>
                  Доступно
                </th>
                <SortableHeader
                  label="Дата поступления"
                  field="inboundDate"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  className="text-end"
                  style={{ width: '22%' }}
                />
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, idx) => (
                  <tr key={idx} className="placeholder-glow">
                    <td>
                      <span className="placeholder col-8 rounded"></span>
                    </td>
                    <td>
                      <span className="placeholder col-7 rounded"></span>
                    </td>
                    <td className="text-end">
                      <span className="placeholder col-5 rounded"></span>
                    </td>
                    <td className="text-end">
                      <span className="placeholder col-4 rounded"></span>
                    </td>
                    <td className="text-end">
                      <span className="placeholder col-5 rounded"></span>
                    </td>
                    <td className="text-end">
                      <span className="placeholder col-6 rounded"></span>
                    </td>
                  </tr>
                ))
              ) : stocks.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-5 text-muted">
                    <i className="bi bi-inbox fs-2 d-block mb-2"></i>
                    Запасы не найдены
                  </td>
                </tr>
              ) : (
                stocks.map((s) => (
                  <tr key={s.id}>
                    <td className="fw-bold text-dark">{s.productSku}</td>
                    <td className="fw-medium text-dark">{s.locationCode}</td>
                    <td className="text-end">{s.quantity}</td>
                    <td
                      className={`text-end ${
                        s.reservedQuantity > 0
                          ? 'fw-medium text-warning-emphasis'
                          : 'text-secondary'
                      }`}
                    >
                      {s.reservedQuantity}
                    </td>
                    <td className="text-end fw-semibold text-success">{s.availableQuantity}</td>
                    <td className="text-end text-secondary small">
                      {s.inboundDate ? formatDateTime(s.inboundDate) : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          disabled={loading}
        />
      </div>
    </div>
  );
}
