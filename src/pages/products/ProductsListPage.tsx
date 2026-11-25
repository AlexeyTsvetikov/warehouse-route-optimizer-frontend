import { useEffect, useState, useCallback, type SyntheticEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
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
    const [searchParams, setSearchParams] = useSearchParams();

    const currentPage = Number(searchParams.get('page')) || 1;
    const appliedSearch = searchParams.get('search') || '';
    const appliedCategory = searchParams.get('category')
        ? Number(searchParams.get('category'))
        : undefined;

    const [products, setProducts] = useState<ProductResponse[]>([]);
    const [categories, setCategories] = useState<CategoryResponse[]>([]);
    const [searchInput, setSearchInput] = useState(appliedSearch);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const canManage = canManageCatalog(user);

    const updateUrlParams = useCallback(
        (page: number, search: string, category?: number) => {
            const params: Record<string, string> = {};
            if (page > 1) params.page = String(page);
            if (search.trim()) params.search = search.trim();
            if (category) params.category = String(category);
            setSearchParams(params);
        },
        [setSearchParams]
    );

    useEffect(() => {
        categoryService
            .getAll(1, 100, 'name', 'ASC')
            .then((data) => setCategories(data.content))
            .catch(() => setCategories([]));
    }, []);

    useEffect(() => {
        let isCancelled = false;
        setSearchInput(appliedSearch);

        const fetchProducts = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await productService.getAll(
                    currentPage,
                    10,
                    'sku',
                    'ASC',
                    appliedSearch,
                    appliedCategory
                );
                if (isCancelled) return;

                if (data.content.length === 0 && currentPage > 1 && data.page.totalPages > 0) {
                    updateUrlParams(data.page.totalPages, appliedSearch, appliedCategory);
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
    }, [currentPage, appliedSearch, appliedCategory, updateUrlParams]);

    const handleSearchSubmit = (e: SyntheticEvent) => {
        e.preventDefault();
        updateUrlParams(1, searchInput, appliedCategory);
    };

    const handleCategoryChange = (value: string) => {
        const categoryId = value ? Number(value) : undefined;
        updateUrlParams(1, appliedSearch, categoryId);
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
                    <i className="bi bi-box2 me-2"></i> Товары
                </h1>

                {error && <div className="alert alert-danger">{error}</div>}

                <div className="row g-2 mb-4 align-items-center">
                    <div className="col-12 col-md-3">
                        <select
                            aria-label="Фильтр по категории"
                            className="form-select"
                            value={appliedCategory ?? ''}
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
                        <form onSubmit={handleSearchSubmit} className="d-flex gap-2">
                            <input
                                type="text"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                className="form-control"
                                placeholder="Поиск..."
                                aria-label="Поиск по артикулу или наименованию"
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
                            <Link to={`/products/create${currentQueryString}`} className="btn btn-success w-100">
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
                                <i className="bi bi-upc-scan me-1"></i> SKU
                            </th>
                            <th>
                                <i className="bi bi-tag me-1"></i> Название
                            </th>
                            <th>
                                <i className="bi bi-folder me-1"></i> Категория
                            </th>
                            <th>
                                <i className="bi bi-file-text me-1"></i> Описание
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={4} className="text-center py-4 text-muted">
                                    Загрузка...
                                </td>
                            </tr>
                        ) : products.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="text-center text-muted py-4">
                                    <i className="bi bi-inbox me-1"></i> Ничего не найдено
                                </td>
                            </tr>
                        ) : (
                            products.map((p) => (
                                <tr
                                    key={p.id}
                                    onClick={() => navigate(`/products/${p.id}${currentQueryString}`)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <td className="fw-bold">{p.sku}</td>
                                    <td>{p.name}</td>
                                    <td>{p.categoryName}</td>
                                    <td>{p.description || '—'}</td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </div>

                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={(page) => updateUrlParams(page, appliedSearch, appliedCategory)}
                    disabled={loading}
                />
            </div>
        </div>
    );
}
