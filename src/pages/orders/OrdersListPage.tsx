import { useEffect, useState, useCallback, type SyntheticEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import { canManageCatalog } from '../../utils/permissions';
import { Pagination } from '../../components/Pagination';
import {
    ORDER_STATUS_LABELS,
    ORDER_TYPE_LABELS,
    type OrderResponse,
    type OrderStatus,
} from '../../types/order';
import type { AuthUserResponse } from '../../types/auth';

const ALL_STATUSES: OrderStatus[] = ['NEW', 'PROCESSING', 'COMPLETED', 'CANCELLED'];

interface OrdersListPageProps {
    user: AuthUserResponse;
}

export function getOrderStatusBadgeClass(status: OrderStatus): string {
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

export function formatDateTime(isoString: string): string {
    if (!isoString) return '—';
    const d = new Date(isoString);
    return d.toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function OrdersListPage({ user }: OrdersListPageProps) {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const currentPage = Number(searchParams.get('page')) || 1;
    const appliedSearch = searchParams.get('search') || '';
    const appliedStatus = (searchParams.get('status') as OrderStatus) || '';

    const [orders, setOrders] = useState<OrderResponse[]>([]);
    const [searchInput, setSearchInput] = useState(appliedSearch);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const canManage = canManageCatalog(user);

    const updateUrlParams = useCallback(
        (page: number, search: string, status: string) => {
            const params: Record<string, string> = {};
            if (page > 1) params.page = String(page);
            if (search.trim()) params.search = search.trim();
            if (status) params.status = status;
            setSearchParams(params);
        },
        [setSearchParams]
    );

    useEffect(() => {
        let isCancelled = false;
        setSearchInput(appliedSearch);

        const fetchOrders = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await orderService.getAll(
                    currentPage,
                    10,
                    'createdAt',
                    'DESC',
                    appliedSearch,
                    appliedStatus
                );
                if (isCancelled) return;

                if (data.content.length === 0 && currentPage > 1 && data.page.totalPages > 0) {
                    updateUrlParams(data.page.totalPages, appliedSearch, appliedStatus);
                    return;
                }

                setOrders(data.content);
                setTotalPages(data.page.totalPages);
            } catch {
                if (!isCancelled) {
                    setError('Не удалось загрузить список заказов');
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
    }, [currentPage, appliedSearch, appliedStatus, updateUrlParams]);

    const handleSearchSubmit = (e: SyntheticEvent) => {
        e.preventDefault();
        updateUrlParams(1, searchInput, appliedStatus);
    };

    const handleStatusChange = (newStatus: string) => {
        updateUrlParams(1, appliedSearch, newStatus);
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
                    <i className="bi bi-truck me-2"></i> Заказы
                </h1>

                {error && <div className="alert alert-danger">{error}</div>}

                <div className="row g-2 mb-4 align-items-center">
                    <div className="col-12 col-md-3">
                        <select
                            aria-label="Фильтр по статусу"
                            className="form-select"
                            value={appliedStatus}
                            onChange={(e) => handleStatusChange(e.target.value)}
                            disabled={loading}
                        >
                            <option value="">Все статусы</option>
                            {ALL_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                    {ORDER_STATUS_LABELS[s]} ({s})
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
                                placeholder="Поиск по номеру, клиенту или региону..."
                                aria-label="Поиск заказов"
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
                            <Link to={`/orders/create${currentQueryString}`} className="btn btn-success w-100">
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
                                <i className="bi bi-hash me-1"></i> Номер
                            </th>
                            <th>
                                <i className="bi bi-tag me-1"></i> Тип
                            </th>
                            <th>
                                <i className="bi bi-person me-1"></i> Клиент
                            </th>
                            <th>
                                <i className="bi bi-geo-alt me-1"></i> Регион
                            </th>
                            <th>
                                <i className="bi bi-star me-1"></i> Приоритет
                            </th>
                            <th>
                                <i className="bi bi-calendar me-1"></i> Отправка
                            </th>
                            <th>
                                <i className="bi bi-info-circle me-1"></i> Статус
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={7} className="text-center py-4 text-muted">
                                    Загрузка...
                                </td>
                            </tr>
                        ) : orders.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="text-center text-muted py-4">
                                    <i className="bi bi-inbox me-1"></i> Заказы не найдены
                                </td>
                            </tr>
                        ) : (
                            orders.map((order) => (
                                <tr
                                    key={order.id}
                                    onClick={() => navigate(`/orders/${order.orderNumber}${currentQueryString}`)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <td className="fw-bold">{order.orderNumber}</td>
                                    <td>{ORDER_TYPE_LABELS[order.type] ?? order.type}</td>
                                    <td>{order.customerName || '—'}</td>
                                    <td>{order.destinationRegion}</td>
                                    <td>{order.priority ?? '—'}</td>
                                    <td>{formatDateTime(order.plannedDeparture)}</td>
                                    <td>
                                            <span className={getOrderStatusBadgeClass(order.status)}>
                                                {ORDER_STATUS_LABELS[order.status] ?? order.status}
                                            </span>
                                    </td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </div>

                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={(page) => updateUrlParams(page, appliedSearch, appliedStatus)}
                    disabled={loading}
                />
            </div>
        </div>
    );
}
