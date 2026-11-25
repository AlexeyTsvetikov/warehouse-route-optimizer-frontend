import { useEffect, useState, useCallback, type SyntheticEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { stockService } from '../../services/stockService';
import { locationService } from '../../services/locationService';
import { Pagination } from '../../components/Pagination';
import { formatDateTime } from '../orders/OrdersListPage';
import type { StockResponse } from '../../types/product';
import type { LocationResponse } from '../../types/location';

export function StocksListPage() {
    const [searchParams, setSearchParams] = useSearchParams();

    const currentPage = Number(searchParams.get('page')) || 1;
    const appliedSearch = searchParams.get('search') || '';
    const appliedLocation = searchParams.get('location') || '';

    const [stocks, setStocks] = useState<StockResponse[]>([]);
    const [locations, setLocations] = useState<LocationResponse[]>([]);
    const [searchInput, setSearchInput] = useState(appliedSearch);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const updateUrlParams = useCallback(
        (page: number, search: string, location: string) => {
            const params: Record<string, string> = {};
            if (page > 1) params.page = String(page);
            if (search.trim()) params.search = search.trim();
            if (location.trim()) params.location = location.trim();
            setSearchParams(params);
        },
        [setSearchParams]
    );

    useEffect(() => {
        locationService
            .getAll(1, 100, 'code', 'ASC')
            .then((data) => setLocations(data.content))
            .catch(() => setLocations([]));
    }, []);

    useEffect(() => {
        let isCancelled = false;
        setSearchInput(appliedSearch);

        const fetchStocks = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await stockService.getAll(
                    currentPage,
                    10,
                    appliedSearch,
                    appliedLocation
                );
                if (isCancelled) return;

                if (data.content.length === 0 && currentPage > 1 && data.page.totalPages > 0) {
                    updateUrlParams(data.page.totalPages, appliedSearch, appliedLocation);
                    return;
                }

                setStocks(data.content);
                setTotalPages(data.page.totalPages);
            } catch {
                if (!isCancelled) {
                    setError('Не удалось загрузить список запасов');
                }
            } finally {
                if (!isCancelled) {
                    setLoading(false);
                }
            }
        };

        void fetchStocks();

        return () => {
            isCancelled = true;
        };
    }, [currentPage, appliedSearch, appliedLocation, updateUrlParams]);

    const handleSearchSubmit = (e: SyntheticEvent) => {
        e.preventDefault();
        updateUrlParams(1, searchInput, appliedLocation);
    };

    const handleLocationChange = (newLocation: string) => {
        updateUrlParams(1, appliedSearch, newLocation);
    };

    const handleReset = () => {
        setSearchInput('');
        setSearchParams({});
    };

    return (
        <div className="container">
            <div className="card card-custom p-4">
                <h1 className="text-center mb-4">
                    <i className="bi bi-grid-3x2 me-2"></i> Запасы
                </h1>

                {error && <div className="alert alert-danger">{error}</div>}

                <div className="row g-2 mb-4 align-items-center">
                    <div className="col-12 col-md-3">
                        <select
                            aria-label="Фильтр по локации"
                            className="form-select"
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
                        <form onSubmit={handleSearchSubmit} className="d-flex gap-2">
                            <input
                                type="text"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                className="form-control"
                                placeholder="Поиск по SKU..."
                                aria-label="Поиск по артикулу"
                            />
                            <button type="submit" className="btn btn-primary" title="Найти" disabled={loading}>
                                <i className="bi bi-search"></i>
                            </button>
                            <button
                                type="button"
                                onClick={handleReset}
                                className="btn btn-outline-secondary"
                                title="Сбросить"
                                disabled={loading}
                            >
                                <i className="bi bi-arrow-repeat"></i>
                            </button>
                        </form>
                    </div>
                </div>

                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead className="table-light">
                        <tr style={{ backgroundColor: '#e8f5e9' }}>
                            <th>
                                <i className="bi bi-upc-scan me-1"></i> SKU
                            </th>
                            <th>
                                <i className="bi bi-geo-alt me-1"></i> Локация
                            </th>
                            <th>
                                <i className="bi bi-123 me-1"></i> Количество
                            </th>
                            <th>
                                <i className="bi bi-lock me-1"></i> Резерв
                            </th>
                            <th>
                                <i className="bi bi-check-circle me-1"></i> Доступно
                            </th>
                            <th>
                                <i className="bi bi-calendar-date me-1"></i> Дата поступления
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={6} className="text-center py-4 text-muted">
                                    Загрузка...
                                </td>
                            </tr>
                        ) : stocks.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="text-center text-muted py-4">
                                    <i className="bi bi-inbox me-1"></i> Запасы не найдены
                                </td>
                            </tr>
                        ) : (
                            stocks.map((s) => (
                                <tr key={s.id}>
                                    <td className="fw-bold">{s.productSku}</td>
                                    <td>{s.locationCode}</td>
                                    <td>{s.quantity}</td>
                                    <td>{s.reservedQuantity}</td>
                                    <td>{s.availableQuantity}</td>
                                    <td>{s.inboundDate ? formatDateTime(s.inboundDate) : '—'}</td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </div>

                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={(page) => updateUrlParams(page, appliedSearch, appliedLocation)}
                    disabled={loading}
                />
            </div>
        </div>
    );
}
