import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { categoryService } from '../../services/categoryService';
import { useFilteredList } from '../../hooks/useFilteredList';
import { SortableHeader } from '../../components/SortableHeader';
import { canManageCatalog } from '../../utils/permissions';
import { Pagination } from '../../components/Pagination';
import type { CategoryResponse } from '../../types/category';
import type { AuthUserResponse } from '../../types/auth';

interface CategoriesListPageProps {
  user: AuthUserResponse;
}

export function CategoriesListPage({ user }: CategoriesListPageProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    currentPage,
    appliedSearch,
    appliedSort,
    appliedOrder,
    searchInput,
    setSearchInput,
    updateUrlParams,
    handleSearchSubmit,
    handleSort,
    handleReset,
  } = useFilteredList('filter', 'name', 'ASC');

  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const canManage = canManageCatalog(user);

  useEffect(() => {
    let isCancelled = false;

    const fetchCategories = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await categoryService.getAll(
          currentPage,
          10,
          appliedSort,
          appliedOrder,
          appliedSearch
        );
        if (isCancelled) return;

        if (data.content.length === 0 && currentPage > 1 && data.page.totalPages > 0) {
          updateUrlParams(data.page.totalPages, appliedSearch, '');
          return;
        }

        setCategories(data.content);
        setTotalPages(data.page.totalPages);
      } catch {
        if (!isCancelled) {
          setError('Не удалось загрузить список категорий');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    void fetchCategories();

    return () => {
      isCancelled = true;
    };
  }, [currentPage, appliedSearch, appliedSort, appliedOrder, updateUrlParams]);

  const currentQueryString = location.search;
  const hasActiveFilters = Boolean(appliedSearch);

  return (
    <div className="container py-3">
      <div className="card card-custom p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 mb-3 border-bottom">
          <h1 className="h4 mb-0 fw-bold d-flex align-items-center gap-2">
            <i className="bi bi-folder2-open text-success fs-5"></i>
            <span>Категории товаров</span>
          </h1>

          {canManage && (
            <Link
              to={`/categories/create${currentQueryString}`}
              className="btn btn-success d-inline-flex align-items-center gap-2 px-3"
            >
              <i className="bi bi-plus-circle"></i>
              <span>Добавить категорию</span>
            </Link>
          )}
        </div>

        {error && <div className="alert alert-danger mb-3">{error}</div>}

        <div className="row g-2 mb-4 align-items-stretch">
          <div className="col-12 col-md">
            <form onSubmit={handleSearchSubmit} className="d-flex gap-2 h-100">
              <div className="input-group">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="form-control"
                  placeholder="Поиск по названию или описанию..."
                  aria-label="Поиск по названию или описанию категории"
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
                  label="Название"
                  field="name"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '320px' }}
                />
                <th>Описание</th>
                {canManage && <th style={{ width: '32px' }}></th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, idx) => (
                  <tr key={idx} className="placeholder-glow">
                    <td>
                      <span className="placeholder col-8 rounded"></span>
                    </td>
                    <td>
                      <span className="placeholder col-10 rounded"></span>
                    </td>
                    {canManage && <td></td>}
                  </tr>
                ))
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={canManage ? 3 : 2} className="text-center py-5 text-muted">
                    <i className="bi bi-inbox fs-2 d-block mb-2"></i>
                    Категории не найдены
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr
                    key={cat.id}
                    onClick={() =>
                      canManage && navigate(`/categories/edit/${cat.id}${currentQueryString}`)
                    }
                    style={{ cursor: canManage ? 'pointer' : 'default' }}
                  >
                    <td className="fw-semibold text-dark">{cat.name}</td>
                    <td className="text-secondary">{cat.description || '—'}</td>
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
          onPageChange={(page) => updateUrlParams(page, appliedSearch, '')}
          disabled={loading}
        />
      </div>
    </div>
  );
}
