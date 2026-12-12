import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { useFilteredList } from '../../hooks/useFilteredList';
import { SortableHeader } from '../../components/SortableHeader';
import { canManageCatalog } from '../../utils/permissions';
import { Pagination } from '../../components/Pagination';
import type { ProductResponse } from '../../types/product';
import type { CategoryResponse } from '../../types/category';
import type { AuthUserResponse } from '../../types/auth';

interface ProductsListPageProps {
  user: AuthUserResponse;
}

export function ProductsListPage({ user }: ProductsListPageProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    currentPage,
    appliedSearch,
    appliedFilter: appliedCategoryStr,
    appliedSort,
    appliedOrder,
    searchInput,
    setSearchInput,
    updateUrlParams,
    handleSearchSubmit,
    handleFilterChange: handleCategoryChange,
    handleSort,
    handleReset,
  } = useFilteredList('category', 'sku', 'ASC');

  const appliedCategory = appliedCategoryStr ? Number(appliedCategoryStr) : undefined;

  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const canManage = canManageCatalog(user);

  useEffect(() => {
    categoryService
      .getAll(1, 100, 'name', 'ASC')
      .then((data) => setCategories(data.content))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await productService.getAll(
          currentPage,
          10,
          appliedSort,
          appliedOrder,
          appliedSearch,
          appliedCategory
        );
        if (isCancelled) return;

        if (data.content.length === 0 && currentPage > 1 && data.page.totalPages > 0) {
          updateUrlParams(data.page.totalPages, appliedSearch, appliedCategoryStr);
          return;
        }

        setProducts(data.content);
        setTotalPages(data.page.totalPages);
      } catch {
        if (!isCancelled) {
          setError('Не удалось загрузить список товаров');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    void fetchProducts();

    return () => {
      isCancelled = true;
    };
  }, [
    currentPage,
    appliedSearch,
    appliedCategory,
    appliedCategoryStr,
    appliedSort,
    appliedOrder,
    updateUrlParams,
  ]);

  const currentQueryString = location.search;
  const hasActiveFilters = Boolean(appliedSearch || appliedCategoryStr);

  return (
    <div className="container py-3">
      <div className="card card-custom p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 mb-3 border-bottom">
          <h1 className="h4 mb-0 fw-bold d-flex align-items-center gap-2">
            <i className="bi bi-box-seam text-success fs-5"></i>
            <span>Товары</span>
          </h1>

          {canManage && (
            <Link
              to={`/products/create${currentQueryString}`}
              className="btn btn-success d-inline-flex align-items-center gap-2 px-3 py-2"
            >
              <i className="bi bi-plus-circle"></i>
              <span>Добавить товар</span>
            </Link>
          )}
        </div>

        <div className="row g-2 mb-4 align-items-stretch">
          <div className="col-12 col-md-4 col-lg-3">
            <select
              aria-label="Фильтр по категории"
              className="form-select h-100"
              value={appliedCategoryStr}
              onChange={(e) => handleCategoryChange(e.target.value)}
              disabled={loading}
            >
              <option value="">Все категории</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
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
                  placeholder="Артикул или наименование..."
                  aria-label="Поиск"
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

        {error && <div className="alert alert-danger mb-3">{error}</div>}

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-3">
            <thead className="table-light">
              <tr>
                <SortableHeader
                  label="Артикул"
                  field="sku"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '160px' }}
                />
                <SortableHeader
                  label="Наименование"
                  field="name"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                />
                <th>Описание</th>
                <th style={{ width: '32px' }}></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 7 }).map((_, idx) => (
                  <tr key={idx} className="placeholder-glow">
                    <td>
                      <span className="placeholder col-8 rounded"></span>
                    </td>
                    <td>
                      <span className="placeholder col-9 rounded"></span>
                    </td>
                    <td>
                      <span className="placeholder col-10 rounded"></span>
                    </td>
                    <td></td>
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-5 text-muted">
                    <i className="bi bi-inbox fs-2 d-block mb-2"></i>
                    По выбранным параметрам товаров нет
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => navigate(`/products/${p.id}${currentQueryString}`)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="fw-bold text-dark">{p.sku}</td>
                    <td>
                      <div className="fw-medium text-dark">{p.name}</div>
                      <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                        {p.categoryName}
                      </div>
                    </td>
                    <td
                      className="text-secondary small text-truncate"
                      style={{ maxWidth: '380px' }}
                      title={p.description ?? undefined}
                    >
                      {p.description || '—'}
                    </td>
                    <td className="text-end text-muted">
                      <i className="bi bi-chevron-right small"></i>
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
          onPageChange={(page) => updateUrlParams(page, appliedSearch, appliedCategoryStr)}
          disabled={loading}
        />
      </div>
    </div>
  );
}
