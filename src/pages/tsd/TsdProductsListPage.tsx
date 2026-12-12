import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { useFilteredList } from '../../hooks/useFilteredList';
import { Pagination } from '../../components/Pagination';
import type { ProductResponse } from '../../types/product';
import type { CategoryResponse } from '../../types/category';

export function TsdProductsListPage() {
  const {
    currentPage,
    appliedSearch,
    appliedFilter,
    searchInput,
    setSearchInput,
    updateUrlParams,
    handleSearchSubmit,
    handleFilterChange,
    handleReset,
  } = useFilteredList('category');

  const appliedCategory = appliedFilter ? Number(appliedFilter) : undefined;

  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
      setErrorMessage(null);
      try {
        const data = await productService.getAll(
          currentPage,
          20,
          'sku',
          'ASC',
          appliedSearch,
          appliedCategory
        );
        if (isCancelled) return;

        if (data.content.length === 0 && currentPage > 1 && data.page.totalPages > 0) {
          updateUrlParams(data.page.totalPages, appliedSearch, appliedFilter);
          return;
        }

        setProducts(data.content);
        setTotalPages(data.page.totalPages);
      } catch {
        if (!isCancelled) {
          setErrorMessage('Не удалось загрузить список товаров');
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
  }, [currentPage, appliedSearch, appliedFilter, appliedCategory, updateUrlParams]);

  const hasActiveFilters = Boolean(appliedSearch || appliedFilter);

  return (
    <div
      className="card card-custom"
      style={{ minHeight: '75vh', display: 'flex', flexDirection: 'column' }}
    >
      <div className="p-3 border-bottom d-flex justify-content-between align-items-center">
        <h1 className="h5 mb-0 text-dark fw-bold d-flex align-items-center gap-2">
          <i className="bi bi-box-seam text-success"></i>
          <span>Товары</span>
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
          aria-label="Категория товаров"
        >
          <option value="">Все категории</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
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
              placeholder="Поиск по артикулу или названию..."
              aria-label="Поиск по артикулу или наименованию"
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
        ) : products.length === 0 ? (
          <div className="text-center text-muted py-5">
            <i className="bi bi-inbox fs-1 d-block mb-2"></i>
            <div>Ничего не найдено</div>
          </div>
        ) : (
          products.map((p) => (
            <Link
              key={p.id}
              to={`/tsd/products/${p.id}`}
              className="list-group-item list-group-item-action mb-2 rounded-3 p-3 border shadow-sm text-decoration-none d-block bg-white"
            >
              <div className="d-flex align-items-center">
                <div className="bg-light rounded-2 p-2 me-3 text-secondary">
                  <i className="bi bi-box2 fs-4"></i>
                </div>
                <div className="flex-grow-1 min-w-0">
                  <div className="d-flex justify-content-between align-items-baseline gap-2">
                    <strong className="text-dark">{p.sku}</strong>
                    <small className="text-muted text-truncate">{p.categoryName}</small>
                  </div>
                  <div className="mt-1 text-dark small text-truncate">{p.name}</div>
                </div>
                <div className="ms-2 text-muted">
                  <i className="bi bi-chevron-right small"></i>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="px-3 pb-3 border-top pt-2">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => updateUrlParams(page, appliedSearch, appliedFilter)}
            disabled={loading}
          />
        </div>
      )}
    </div>
  );
}
