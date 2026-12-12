import { useEffect, useState } from 'react';
import { categoryService } from '../../services/categoryService';
import { useFilteredList } from '../../hooks/useFilteredList';
import { Pagination } from '../../components/Pagination';
import type { CategoryResponse } from '../../types/category';

export function TsdCategoriesListPage() {
  const {
    currentPage,
    appliedSearch,
    searchInput,
    setSearchInput,
    updateUrlParams,
    handleSearchSubmit,
    handleReset,
  } = useFilteredList();

  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const fetchCategories = async () => {
      setLoading(true);
      setErrorMessage(null);
      try {
        const data = await categoryService.getAll(currentPage, 15, 'name', 'ASC', appliedSearch);
        if (isCancelled) return;

        if (data.content.length === 0 && currentPage > 1 && data.page.totalPages > 0) {
          updateUrlParams(data.page.totalPages, appliedSearch, '');
          return;
        }

        setCategories(data.content);
        setTotalPages(data.page.totalPages);
      } catch {
        if (!isCancelled) {
          setErrorMessage('Не удалось загрузить категории');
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
  }, [currentPage, appliedSearch, updateUrlParams]);

  const hasActiveSearch = Boolean(appliedSearch);

  return (
    <div
      className="card card-custom"
      style={{ minHeight: '75vh', display: 'flex', flexDirection: 'column' }}
    >
      <div className="p-3 border-bottom d-flex justify-content-between align-items-center">
        <h1 className="h5 mb-0 text-dark fw-bold d-flex align-items-center gap-2">
          <i className="bi bi-tags text-success"></i>
          <span>Категории</span>
        </h1>
        {hasActiveSearch && (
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

        <form onSubmit={handleSearchSubmit}>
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
        ) : categories.length === 0 ? (
          <div className="text-center text-muted py-5">
            <i className="bi bi-inbox fs-1 d-block mb-2"></i>
            <div>Ничего не найдено</div>
          </div>
        ) : (
          categories.map((cat) => (
            <div key={cat.id} className="mb-2 rounded-3 p-3 border shadow-sm bg-white">
              <div className="d-flex align-items-center">
                <div className="bg-light rounded-2 p-2 me-3 text-secondary">
                  <i className="bi bi-tag fs-4"></i>
                </div>
                <div className="flex-grow-1 min-w-0">
                  <strong className="text-dark d-block">{cat.name}</strong>
                  {cat.description && (
                    <div className="mt-1 text-secondary small">{cat.description}</div>
                  )}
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
            onPageChange={(page) => updateUrlParams(page, appliedSearch, '')}
            disabled={loading}
          />
        </div>
      )}
    </div>
  );
}
