import { useEffect, useState, useCallback, type SyntheticEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { locationService } from '../../services/locationService';
import { canManageCatalog } from '../../utils/permissions';
import { Pagination } from '../../components/Pagination';
import { LOCATION_TYPE_LABELS, type LocationResponse } from '../../types/location';
import type { AuthUserResponse } from '../../types/auth';

interface LocationsListPageProps {
    user: AuthUserResponse;
}

export function LocationsListPage({ user }: LocationsListPageProps) {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const currentPage = Number(searchParams.get('page')) || 1;
    const appliedSearch = searchParams.get('search') || '';

    const [locations, setLocations] = useState<LocationResponse[]>([]);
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

        const fetchLocations = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await locationService.getAll(currentPage, 10, 'code', 'ASC', appliedSearch);
                if (isCancelled) return;

                if (data.content.length === 0 && currentPage > 1 && data.page.totalPages > 0) {
                    updateUrlParams(data.page.totalPages, appliedSearch);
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
    }, [currentPage, appliedSearch, updateUrlParams]);

    const handleSearchSubmit = (e: SyntheticEvent) => {
        e.preventDefault();
        updateUrlParams(1, searchInput);
    };

    const handleReset = () => {
        setSearchInput('');
        setSearchParams({});
    };

    const formatDimensions = (loc: LocationResponse) => {
        if (loc.width != null && loc.depth != null && loc.height != null) {
            return `${loc.width}×${loc.depth}×${loc.height}`;
        }
        return '—';
    };

    const currentQueryString = searchParams.toString() ? `?${searchParams.toString()}` : '';

    return (
        <div className="container">
            <div className="card card-custom p-4">
                <h1 className="text-center mb-4">
                    <i className="bi bi-geo-alt me-2"></i> Локации склада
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
                                aria-label="Поиск по коду или типу локации"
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
                            <Link to={`/locations/create${currentQueryString}`} className="btn btn-success w-100">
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
                                <i className="bi bi-upc-scan me-1"></i> Код
                            </th>
                            <th>
                                <i className="bi bi-grid-3x3-gap-fill me-1"></i> Тип
                            </th>
                            <th>
                                <i className="bi bi-aspect-ratio me-1"></i> Размеры (Ш×Г×В)
                            </th>
                            <th>
                                <i className="bi bi-handbag-fill me-1"></i> Макс. вес, кг
                            </th>
                            <th>
                                <i className="bi bi-info-circle me-1"></i> Статус
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={5} className="text-center py-4 text-muted">
                                    Загрузка...
                                </td>
                            </tr>
                        ) : locations.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="text-center py-4 text-muted">
                                    <i className="bi bi-inbox me-1"></i> Ничего не найдено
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
                                    <td className="fw-bold">{loc.code}</td>
                                    <td>{LOCATION_TYPE_LABELS[loc.type] ?? loc.type}</td>
                                    <td>{formatDimensions(loc)}</td>
                                    <td>{loc.maxWeight != null ? `${loc.maxWeight} кг` : '—'}</td>
                                    <td>{loc.isActive ? 'Используется' : 'Не используется'}</td>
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
