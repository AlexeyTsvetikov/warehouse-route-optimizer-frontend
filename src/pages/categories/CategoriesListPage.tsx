import { useEffect, useState, useCallback, type SyntheticEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { categoryService } from '../../services/categoryService';
import { canManageCatalog } from '../../utils/permissions';
import { Pagination } from '../../components/Pagination';
import type { CategoryResponse } from '../../types/category';
import type { AuthUserResponse } from '../../types/auth';

interface CategoriesListPageProps {
    user: AuthUserResponse;
}

export function CategoriesListPage({ user }: CategoriesListPageProps) {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const currentPage = Number(searchParams.get('page')) || 1;
    const appliedSearch = searchParams.get('search') || '';

    const [categories, setCategories] = useState<CategoryResponse[]>([]);
    const [searchInput, setSearchInput] = useState(appliedSearch);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const canManage = canManageCatalog(user);

    const updateUrlParams = useCallback(
        (page: number, search: string) => {
            const params: Record<string, string> = {};
            if (page > 1) params.page = String(page);
            if (search.trim()) params.search = search.trim();
            setSearchParams(params);
        },
        [setSearchParams]
    );

    useEffect(() => {
        let isCancelled = false;
        setSearchInput(appliedSearch);

        const fetchCategories = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await categoryService.getAll(currentPage, 10, 'name', 'ASC', appliedSearch);
                if (isCancelled) return;

                if (data.content.length === 0 && currentPage > 1 && data.page.totalPages > 0) {
                    updateUrlParams(data.page.totalPages, appliedSearch);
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
    }, [currentPage, appliedSearch, updateUrlParams]);

    const handleSearchSubmit = (e: SyntheticEvent) => {
        e.preventDefault();
        updateUrlParams(1, searchInput);
    };

    const handleReset = () => {
        setSearchInput('');
        setSearchParams({});
    };

    const currentQueryString = searchParams.toString() ? `?${searchParams.toString()}` : '';

    return (
        <div className="container">
            <div className="card card-custom p-4">
                <h1 className="text-center mb-4">
                    <i className="bi bi-folder2-open me-2"></i> Категории товаров
                </h1>

                {error && <div className="alert alert-danger">{error}</div>}

                <div className="row g-2 mb-4 align-items-center">
                    <div className="col-12 col-md">
                        <form onSubmit={handleSearchSubmit} className="d-flex gap-2">
                            <input
                                type="text"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                className="form-control"
                                placeholder="Поиск..."
                                aria-label="Поиск по названию или описанию категории"
                            />
                            <button type="submit" className="btn btn-primary" title="Найти" disabled={loading}>
                                <i className="bi bi-search"></i>
                            </button>
                            <button
                                type="button"
                                onClick={handleReset}
                                className="btn btn-outline-secondary"
                                title="Сбросить поиск"
                                disabled={loading}
                            >
                                <i className="bi bi-arrow-repeat"></i>
                            </button>
                        </form>
                    </div>

                    {canManage && (
                        <div className="col-12 col-md-auto">
                            <Link to={`/categories/create${currentQueryString}`} className="btn btn-success w-100">
                                <i className="bi bi-plus-lg me-1"></i> Добавить
                            </Link>
                        </div>
                    )}
                </div>

                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead className="table-light">
                        <tr style={{ backgroundColor: '#e8f5e9' }}>
                            <th>
                                <i className="bi bi-tag me-1"></i> Название
                            </th>
                            <th>
                                <i className="bi bi-file-text me-1"></i> Описание
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={2} className="text-center py-4 text-muted">
                                    Загрузка...
                                </td>
                            </tr>
                        ) : categories.length === 0 ? (
                            <tr>
                                <td colSpan={2} className="text-center py-4 text-muted">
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
                                    <td className="fw-bold">{cat.name}</td>
                                    <td>{cat.description}</td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </div>

                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={(page) => updateUrlParams(page, appliedSearch)}
                    disabled={loading}
                />
            </div>
        </div>
    );
}
