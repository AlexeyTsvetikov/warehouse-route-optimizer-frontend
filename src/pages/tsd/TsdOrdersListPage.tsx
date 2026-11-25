import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import { useFilteredList } from '../../hooks/useFilteredList';
import { Pagination } from '../../components/Pagination';
import {
    ALL_ORDER_STATUSES,
    ORDER_STATUS_LABELS,
    ORDER_TYPE_LABELS,
    type OrderResponse,
    type OrderStatus,
} from '../../types/order';

function getOrderBadgeClass(status: OrderStatus): string {
    switch (status) {
        case 'NEW':
            return 'badge-new';
        case 'PROCESSING':
            return 'badge-processing';
        case 'COMPLETED':
            return 'badge-completed';
        case 'CANCELLED':
        default:
            return 'badge-cancelled';
    }
}

export function TsdOrdersListPage() {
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
    } = useFilteredList('status');

    const appliedStatus = (appliedFilter as OrderStatus) || '';

    const [orders, setOrders] = useState<OrderResponse[]>([]);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        let isCancelled = false;

        const fetchOrders = async () => {
            setLoading(true);
            setErrorMessage(null);
            try {
                const data = await orderService.getAll(
                    currentPage,
                    20,
                    'orderNumber',
                    'ASC',
                    appliedSearch,
                    appliedStatus
                );
                if (isCancelled) return;

                if (data.content.length === 0 && currentPage > 1 && data.page.totalPages > 0) {
                    updateUrlParams(data.page.totalPages, appliedSearch, appliedFilter);
                    return;
                }

                setOrders(data.content);
                setTotalPages(data.page.totalPages);
            } catch {
                if (!isCancelled) {
                    setErrorMessage('Не удалось загрузить список заказов');
                }
            } finally {
                if (!isCancelled) {
                    setLoading(false);
                }
            }
        };

        void fetchOrders();

        return () => {
            isCancelled = true;
        };
    }, [currentPage, appliedSearch, appliedFilter, appliedStatus, updateUrlParams]);

    return (
        <div className="card card-custom" style={{ minHeight: '75vh', display: 'flex', flexDirection: 'column' }}>
            <div className="p-3 border-bottom text-center">
                <h5 className="mb-0 text-dark fw-bold">Заказы</h5>
            </div>

            <div className="p-3 border-bottom">
                {errorMessage && <div className="alert alert-danger py-2 mb-2">{errorMessage}</div>}

                <select
                    className="form-select mb-2"
                    value={appliedFilter}
                    onChange={(e) => handleFilterChange(e.target.value)}
                    disabled={loading}
                    aria-label="Выбор статуса"
                >
                    <option value="">Все статусы</option>
                    {ALL_ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                            {ORDER_STATUS_LABELS[s]} ({s})
                        </option>
                    ))}
                </select>

                <form onSubmit={handleSearchSubmit} className="d-flex gap-2">
                    <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        className="form-control"
                        placeholder="Поиск заказов..."
                        aria-label="Поиск заказов"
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
                ) : orders.length === 0 ? (
                    <div className="text-center text-muted py-5">
                        <i className="bi bi-inbox" style={{ fontSize: '4rem' }}></i>
                        <p className="mt-2">Ничего не найдено</p>
                    </div>
                ) : (
                    orders.map((order) => (
                        <Link
                            key={order.id}
                            to={`/tsd/orders/${order.orderNumber}`}
                            className="list-group-item list-group-item-action mb-2 rounded p-3 shadow-sm text-decoration-none d-block"
                        >
                            <div className="d-flex align-items-center">
                                <div className="bg-light rounded p-2 me-3">
                                    <i className="bi bi-truck text-secondary" style={{ fontSize: '1.5rem' }}></i>
                                </div>
                                <div className="flex-grow-1">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <strong className="text-dark">{order.orderNumber}</strong>
                                        <span
                                            className={`badge ${getOrderBadgeClass(order.status)}`}
                                            style={{ padding: '0.4em 0.8em', fontSize: '0.85rem' }}
                                        >
                                            {ORDER_STATUS_LABELS[order.status] ?? order.status}
                                        </span>
                                    </div>
                                    <div className="mt-1 d-flex justify-content-between">
                                        <small className="text-muted">
                                            {ORDER_TYPE_LABELS[order.type] ?? order.type}
                                        </small>
                                        <small className="text-muted">{order.customerName || '—'}</small>
                                    </div>
                                </div>
                                <div className="ms-2">
                                    <i className="bi bi-chevron-right text-muted"></i>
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
