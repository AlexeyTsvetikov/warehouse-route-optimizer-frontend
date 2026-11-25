import { useEffect, useState } from 'react';
import { stockService } from '../../services/stockService';
import { locationService } from '../../services/locationService';
import { useFilteredList } from '../../hooks/useFilteredList';
import { Pagination } from '../../components/Pagination';
import type { StockResponse } from '../../types/product';
import type { LocationResponse } from '../../types/location';

export function TsdStocksListPage() {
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
    } = useFilteredList('location');

    const [stocks, setStocks] = useState<StockResponse[]>([]);
    const [locations, setLocations] = useState<LocationResponse[]>([]);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        locationService
            .getAll(1, 100, 'code', 'ASC')
            .then((data) => setLocations(data.content))
            .catch(() => setLocations([]));
    }, []);

    useEffect(() => {
        let isCancelled = false;

        const fetchStocks = async () => {
            setLoading(true);
            setErrorMessage(null);
            try {
                const data = await stockService.getAll(
                    currentPage,
                    20,
                    appliedSearch,
                    appliedFilter
                );
                if (isCancelled) return;

                if (data.content.length === 0 && currentPage > 1 && data.page.totalPages > 0) {
                    updateUrlParams(data.page.totalPages, appliedSearch, appliedFilter);
                    return;
                }

                setStocks(data.content);
                setTotalPages(data.page.totalPages);
            } catch {
                if (!isCancelled) {
                    setErrorMessage('Не удалось загрузить список запасов');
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
    }, [currentPage, appliedSearch, appliedFilter, updateUrlParams]);

    return (
        <div className="card card-custom" style={{ minHeight: '75vh', display: 'flex', flexDirection: 'column' }}>
            <div className="p-3 border-bottom text-center">
                <h5 className="mb-0 text-dark fw-bold">Запасы</h5>
            </div>

            <div className="p-3 border-bottom">
                {errorMessage && <div className="alert alert-danger py-2 mb-2">{errorMessage}</div>}

                <select
                    className="form-select mb-2"
                    value={appliedFilter}
                    onChange={(e) => handleFilterChange(e.target.value)}
                    disabled={loading}
                    aria-label="Фильтр по локации"
                >
                    <option value="">Все локации</option>
                    {locations.map((loc) => (
                        <option key={loc.id} value={loc.code}>
                            {loc.code}
                        </option>
                    ))}
                </select>

                <form onSubmit={handleSearchSubmit} className="d-flex gap-2">
                    <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        className="form-control"
                        placeholder="Поиск по SKU..."
                        aria-label="Поиск по артикулу"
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
                ) : stocks.length === 0 ? (
                    <div className="text-center text-muted py-5">
                        <i className="bi bi-inbox" style={{ fontSize: '4rem' }}></i>
                        <p className="mt-2">Ничего не найдено</p>
                    </div>
                ) : (
                    stocks.map((s) => (
                        <div
                            key={s.id}
                            className="list-group-item mb-2 rounded p-3 shadow-sm border-0"
                            style={{ background: '#fff' }}
                        >
                            <div className="d-flex align-items-center">
                                <div className="bg-light rounded p-2 me-3">
                                    <i className="bi bi-box-seam text-secondary" style={{ fontSize: '1.5rem' }}></i>
                                </div>

                                <div className="flex-grow-1">
                                    <div className="d-flex justify-content-between align-items-start">
                                        <div>
                                            <strong className="text-dark d-block">{s.productSku}</strong>
                                            <small className="text-muted">
                                                <i className="bi bi-geo-alt me-1"></i>
                                                {s.locationCode}
                                            </small>
                                        </div>

                                        <div className="text-end">
                                            <div className="lh-1">
                                                <span className="fs-5 fw-bold text-dark">{s.quantity}</span>
                                                <small className="text-muted ms-1">шт.</small>
                                            </div>
                                            <div className="mt-1" style={{ fontSize: '0.75rem' }}>
                                                <span className="text-secondary">
                                                    Доступно:{' '}
                                                    <span className="fw-bold text-success">{s.availableQuantity}</span>
                                                </span>
                                                <span className="text-secondary ms-1">
                                                    | Резерв: <span>{s.reservedQuantity}</span>
                                                </span>
                                            </div>
                                        </div>
                                    </div>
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
                        onPageChange={(page) => updateUrlParams(page, appliedSearch, appliedFilter)}
                        disabled={loading}
                    />
                </div>
            )}
        </div>
    );
}
