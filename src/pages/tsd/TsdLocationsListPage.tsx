import { useEffect, useState } from 'react';
import { locationService } from '../../services/locationService';
import { useFilteredList } from '../../hooks/useFilteredList';
import { Pagination } from '../../components/Pagination';
import { LOCATION_TYPE_LABELS, type LocationResponse } from '../../types/location';

export function TsdLocationsListPage() {
    const {
        currentPage,
        appliedSearch,
        searchInput,
        setSearchInput,
        updateUrlParams,
        handleSearchSubmit,
        handleReset,
    } = useFilteredList();

    const [locations, setLocations] = useState<LocationResponse[]>([]);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        let isCancelled = false;

        const fetchLocations = async () => {
            setLoading(true);
            setErrorMessage(null);
            try {
                const data = await locationService.getAll(
                    currentPage,
                    15,
                    'code',
                    'ASC',
                    appliedSearch
                );
                if (isCancelled) return;

                if (data.content.length === 0 && currentPage > 1 && data.page.totalPages > 0) {
                    updateUrlParams(data.page.totalPages, appliedSearch, '');
                    return;
                }

                setLocations(data.content);
                setTotalPages(data.page.totalPages);
            } catch {
                if (!isCancelled) {
                    setErrorMessage('Не удалось загрузить локации');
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

    return (
        <div className="card card-custom" style={{ minHeight: '75vh', display: 'flex', flexDirection: 'column' }}>
            <div className="p-3 border-bottom text-center">
                <h5 className="mb-0 text-dark fw-bold">Локации</h5>
            </div>

            <div className="p-3 border-bottom">
                {errorMessage && <div className="alert alert-danger py-2 mb-2">{errorMessage}</div>}

                <form onSubmit={handleSearchSubmit} className="d-flex gap-2">
                    <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        className="form-control"
                        placeholder="Поиск локаций..."
                        aria-label="Поиск по коду или типу локации"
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
                ) : locations.length === 0 ? (
                    <div className="text-center text-muted py-5">
                        <i className="bi bi-inbox" style={{ fontSize: '4rem' }}></i>
                        <p className="mt-2">Ничего не найдено</p>
                    </div>
                ) : (
                    locations.map((loc) => (
                        <div
                            key={loc.id}
                            className="list-group-item mb-2 rounded p-3 shadow-sm border-0"
                            style={{ background: '#fff' }}
                        >
                            <div className="d-flex align-items-center">
                                <div className="bg-light rounded p-2 me-3">
                                    <i
                                        className={`bi bi-geo-alt ${loc.isActive ? 'text-success' : 'text-muted'}`}
                                        style={{ fontSize: '1.5rem' }}
                                    ></i>
                                </div>

                                <div className="flex-grow-1">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <div>
                                            <strong className="text-dark">{loc.code}</strong>
                                            <span className="text-muted ms-2 small">
                                                • {LOCATION_TYPE_LABELS[loc.type] ?? loc.type}
                                            </span>
                                        </div>

                                        <small
                                            className={`fw-medium ${loc.isActive ? 'text-success' : 'text-danger'}`}
                                        >
                                            <i className="bi bi-circle-fill me-1" style={{ fontSize: '0.5rem' }}></i>
                                            {loc.isActive ? 'Активна' : 'Не активна'}
                                        </small>
                                    </div>

                                    {loc.description && (
                                        <div className="mt-1 text-secondary small">{loc.description}</div>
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
