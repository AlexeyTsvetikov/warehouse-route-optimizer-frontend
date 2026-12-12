import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { locationService } from '../../services/locationService';
import { useFilteredList } from '../../hooks/useFilteredList';
import { SortableHeader } from '../../components/SortableHeader';
import { Pagination } from '../../components/Pagination';
import { canManageCatalog } from '../../utils/permissions';
import {
  LOCATION_TYPE_LABELS,
  type LocationResponse,
  type LocationType,
} from '../../types/location';
import type { AuthUserResponse } from '../../types/auth';

interface LocationsListPageProps {
  user: AuthUserResponse;
}

export function LocationsListPage({ user }: LocationsListPageProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    currentPage,
    appliedSearch,
    appliedFilter: appliedType,
    appliedSort,
    appliedOrder,
    searchInput,
    setSearchInput,
    updateUrlParams,
    handleSearchSubmit,
    handleFilterChange: handleTypeChange,
    handleSort,
    handleReset,
  } = useFilteredList('type', 'code', 'ASC');

  const [locations, setLocations] = useState<LocationResponse[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const canManage = canManageCatalog(user);

  useEffect(() => {
    let isCancelled = false;

    const fetchLocations = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await locationService.getAll(
          currentPage,
          10,
          appliedSort,
          appliedOrder,
          appliedSearch,
          (appliedType as LocationType) || undefined
        );
        if (isCancelled) return;

        if (data.content.length === 0 && currentPage > 1 && data.page.totalPages > 0) {
          updateUrlParams(data.page.totalPages, appliedSearch, appliedType);
          return;
        }

        setLocations(data.content);
        setTotalPages(data.page.totalPages);
      } catch {
        if (!isCancelled) {
          setError('Не удалось загрузить список локаций');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    void fetchLocations();

    return () => {
      isCancelled = true;
    };
  }, [currentPage, appliedSearch, appliedType, appliedSort, appliedOrder, updateUrlParams]);

  const formatDimensions = (loc: LocationResponse) => {
    if (loc.width != null && loc.depth != null && loc.height != null) {
      return `${loc.width}×${loc.depth}×${loc.height}`;
    }
    return '—';
  };

  const currentQueryString = location.search;
  const hasActiveFilters = Boolean(appliedSearch || appliedType);

  return (
    <div className="container py-3">
      <div className="card card-custom p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 mb-3 border-bottom">
          <h1 className="h4 mb-0 fw-bold d-flex align-items-center gap-2">
            <i className="bi bi-geo-alt text-success fs-5"></i>
            <span>Локации склада</span>
          </h1>

          {canManage && (
            <Link
              to={`/locations/create${currentQueryString}`}
              className="btn btn-success d-inline-flex align-items-center gap-2 px-3"
            >
              <i className="bi bi-plus-circle"></i>
              <span>Добавить локацию</span>
            </Link>
          )}
        </div>

        {error && <div className="alert alert-danger mb-3">{error}</div>}

        <div className="row g-2 mb-4 align-items-stretch">
          <div className="col-12 col-md-4 col-lg-3">
            <select
              aria-label="Фильтр по типу локации"
              className="form-select h-100"
              value={appliedType}
              onChange={(e) => handleTypeChange(e.target.value)}
              disabled={loading}
            >
              <option value="">Все типы локаций</option>
              {Object.entries(LOCATION_TYPE_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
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
                  placeholder="Поиск по коду локации..."
                  aria-label="Поиск по коду локации"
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
                  label="Код"
                  field="code"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '16%' }}
                />
                <SortableHeader
                  label="Тип"
                  field="type"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '28%' }}
                />
                <SortableHeader
                  label="Размеры (Ш×Г×В)"
                  field="volume"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '22%' }}
                />
                <SortableHeader
                  label="Макс. вес"
                  field="maxWeight"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '15%' }}
                />
                <SortableHeader
                  label="Статус"
                  field="isActive"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  className="text-center"
                  style={{ width: '15%' }}
                />
                {canManage && <th style={{ width: '4%' }}></th>}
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
                      <span className="placeholder col-9 rounded"></span>
                    </td>
                    <td className="text-end">
                      <span className="placeholder col-7 rounded"></span>
                    </td>
                    <td className="text-end">
                      <span className="placeholder col-6 rounded"></span>
                    </td>
                    <td className="text-end">
                      <span className="placeholder col-7 rounded"></span>
                    </td>
                    {canManage && <td></td>}
                  </tr>
                ))
              ) : locations.length === 0 ? (
                <tr>
                  <td colSpan={canManage ? 6 : 5} className="text-center py-5 text-muted">
                    <i className="bi bi-inbox fs-2 d-block mb-2"></i>
                    Локации не найдены
                  </td>
                </tr>
              ) : (
                locations.map((loc) => (
                  <tr
                    key={loc.id}
                    onClick={() =>
                      canManage && navigate(`/locations/edit/${loc.id}${currentQueryString}`)
                    }
                    style={{ cursor: canManage ? 'pointer' : 'default' }}
                  >
                    <td className="fw-bold text-dark">{loc.code}</td>
                    <td className="text-dark">{LOCATION_TYPE_LABELS[loc.type] ?? loc.type}</td>
                    <td className="text-secondary">
                      {formatDimensions(loc) !== '—' ? `${formatDimensions(loc)} см` : '—'}
                    </td>
                    <td className="text-secondary">
                      {loc.maxWeight != null ? `${loc.maxWeight} кг` : '—'}
                    </td>
                    <td className="text-center">
                      {loc.isActive ? (
                        <span
                          className="badge rounded-2 bg-success-subtle text-success-emphasis border border-success-subtle fw-medium px-2 py-1 d-inline-flex justify-content-center"
                          style={{ minWidth: '116px', fontSize: '0.82rem' }}
                        >
                          Используется
                        </span>
                      ) : (
                        <span
                          className="badge rounded-2 bg-light text-secondary border fw-medium px-2 py-1 d-inline-flex justify-content-center"
                          style={{ minWidth: '116px', fontSize: '0.82rem' }}
                        >
                          Не используется
                        </span>
                      )}
                    </td>
                    {canManage && (
                      <td className="text-end text-muted">
                        <i className="bi bi-chevron-right small"></i>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => updateUrlParams(page, appliedSearch, appliedType)}
          disabled={loading}
        />
      </div>
    </div>
  );
}
