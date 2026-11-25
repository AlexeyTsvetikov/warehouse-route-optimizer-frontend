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
                const data = await categoryService.getAll(
                    currentPage,
                    15,
                    'name',
                    'ASC',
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

    return (
        <div className="card card-custom" style={{ minHeight: '75vh', display: 'flex', flexDirection: 'column' }}>
            <div className="p-3 border-bottom text-center">
                <h5 className="mb-0 text-dark fw-bold">Категории</h5>
            </div>

            <div className="p-3 border-bottom">
                {errorMessage && <div className="alert alert-danger py-2 mb-2">{errorMessage}</div>}

                <form onSubmit={handleSearchSubmit} className="d-flex gap-2">
                    <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        className="form-control"
                        placeholder="Поиск категорий..."
                        aria-label="Поиск по названию или описанию категории"
                    />
                    <button type="submit" className="btn btn-primary" disabled={loading} title="Найти">
                        <i className="bi bi-search"></i>
                    </button>
                    <button
                        type="button"
                        onClick={handleReset}
                        className="btn btn-outline-secondary"
                        disabled={loading}
                        title="Сбросить"
                    >
                        <i className="bi bi-arrow-repeat"></i>
                    </button>
                </form>
            </div>

            <div className="p-3 overflow-auto" style={{ flex: 1 }}>
                {loading ? (
                    <div className="text-center text-muted py-5">Загрузка...</div>
                ) : categories.length === 0 ? (
                    <div className="text-center text-muted py-5">
                        <i className="bi bi-inbox" style={{ fontSize: '4rem' }}></i>
                        <p className="mt-2">Ничего не найдено</p>
                    </div>
                ) : (
                    categories.map((cat) => (
                        <div
                            key={cat.id}
                            className="list-group-item mb-2 rounded p-3 shadow-sm border-0"
                            style={{ background: '#fff' }}
                        >
                            <div className="d-flex align-items-center">
                                <div className="bg-light rounded p-2 me-3">
                                    <i className="bi bi-tag text-secondary" style={{ fontSize: '1.5rem' }}></i>
                                </div>
                                <div className="flex-grow-1">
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
