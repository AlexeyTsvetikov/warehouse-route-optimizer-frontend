import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import { useFilteredList } from '../../hooks/useFilteredList';
import { SortableHeader } from '../../components/SortableHeader';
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
  const location = useLocation();

  const {
    currentPage,
    appliedSearch,
    appliedFilter: appliedStatus,
    appliedSort,
    appliedOrder,
    searchInput,
    setSearchInput,
    updateUrlParams,
    handleSearchSubmit,
    handleFilterChange: handleStatusChange,
    handleSort,
    handleReset,
  } = useFilteredList('status', 'createdAt', 'DESC');

  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const canManage = canManageCatalog(user);

  useEffect(() => {
    let isCancelled = false;

    const fetchOrders = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await orderService.getAll(
          currentPage,
          10,
          appliedSort,
          appliedOrder,
          appliedSearch,
          appliedStatus as OrderStatus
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
  }, [currentPage, appliedSearch, appliedStatus, appliedSort, appliedOrder, updateUrlParams]);

  const currentQueryString = location.search;
  const hasActiveFilters = Boolean(appliedSearch || appliedStatus);

  return (
    <div className="container py-3">
      <div className="card card-custom p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 mb-3 border-bottom">
          <h1 className="h4 mb-0 fw-bold d-flex align-items-center gap-2">
            <i className="bi bi-truck text-success fs-5"></i>
            <span>Заказы</span>
          </h1>

          {canManage && (
            <Link
              to={`/orders/create${currentQueryString}`}
              className="btn btn-success d-inline-flex align-items-center gap-2 px-3"
            >
              <i className="bi bi-plus-circle"></i>
              <span>Добавить заказ</span>
            </Link>
          )}
        </div>

        {error && <div className="alert alert-danger mb-3">{error}</div>}

        <div className="row g-2 mb-4 align-items-stretch">
          <div className="col-12 col-md-4 col-lg-3">
            <select
              aria-label="Фильтр по статусу"
              className="form-select h-100"
              value={appliedStatus}
              onChange={(e) => handleStatusChange(e.target.value)}
              disabled={loading}
            >
              <option value="">Все статусы</option>
              {ALL_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {ORDER_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md">
            <form onSubmit={handleSearchSubmit} className="d-flex gap-2 h-100">
              <div className="input-group">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="form-control"
                  placeholder="Поиск по номеру, клиенту или региону..."
                  aria-label="Поиск заказов"
                />
                <button
                  type="submit"
                  className="btn btn-light border text-secondary px-3"
                  title="Найти"
                  disabled={loading}
                >
                  <i className="bi bi-search"></i>
                </button>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="btn btn-light border text-secondary text-nowrap d-inline-flex align-items-center gap-2 px-3"
                  disabled={loading}
                >
                  <i className="bi bi-arrow-counterclockwise"></i>
                  <span>Сбросить фильтры</span>
                </button>
              )}
            </form>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-3">
            <thead className="table-light">
              <tr>
                <SortableHeader
                  label="Номер"
                  field="orderNumber"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '14%' }}
                />
                <SortableHeader
                  label="Тип"
                  field="type"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '12%' }}
                />
                <SortableHeader
                  label="Клиент"
                  field="customerName"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '16%' }}
                />
                <SortableHeader
                  label="Регион"
                  field="destinationRegion"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '16%' }}
                />
                <SortableHeader
                  label="Приоритет"
                  field="priority"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  className="text-center"
                  style={{ width: '11%' }}
                />
                <SortableHeader
                  label="Отправка"
                  field="plannedDeparture"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '15%' }}
                />
                <SortableHeader
                  label="Статус"
                  field="status"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  className="text-center"
                  style={{ width: '13%' }}
                />
                <th style={{ width: '3%' }}></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, idx) => (
                  <tr key={idx} className="placeholder-glow">
                    <td>
                      <span className="placeholder col-9 rounded"></span>
                    </td>
                    <td>
                      <span className="placeholder col-8 rounded"></span>
                    </td>
                    <td>
                      <span className="placeholder col-8 rounded"></span>
                    </td>
                    <td>
                      <span className="placeholder col-9 rounded"></span>
                    </td>
                    <td className="text-center">
                      <span className="placeholder col-4 rounded"></span>
                    </td>
                    <td>
                      <span className="placeholder col-10 rounded"></span>
                    </td>
                    <td className="text-center">
                      <span className="placeholder col-8 rounded"></span>
                    </td>
                    <td></td>
                  </tr>
                ))
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-5 text-muted">
                    <i className="bi bi-inbox fs-2 d-block mb-2"></i>
                    Заказы не найдены
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => navigate(`/orders/${order.orderNumber}${currentQueryString}`)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="fw-bold text-dark">{order.orderNumber}</td>
                    <td>{ORDER_TYPE_LABELS[order.type] ?? order.type}</td>
                    <td>{order.customerName || '—'}</td>
                    <td>{order.destinationRegion || '—'}</td>
                    <td className="text-center">
                      {order.priority != null ? (
                        <span
                          className={
                            order.priority === 1
                              ? 'fw-bold text-danger'
                              : order.priority === 2
                                ? 'fw-medium text-dark'
                                : 'text-secondary'
                          }
                        >
                          {order.priority}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="text-secondary small">
                      {order.plannedDeparture ? formatDateTime(order.plannedDeparture) : '—'}
                    </td>
                    <td className="text-center">
                      <span
                        className={`badge rounded-2 fw-medium px-2 py-1 d-inline-flex justify-content-center ${getOrderStatusBadgeClass(order.status)}`}
                        style={{ minWidth: '104px', fontSize: '0.82rem' }}
                      >
                        {ORDER_STATUS_LABELS[order.status] ?? order.status}
                      </span>
                    </td>
                    <td className="text-end text-muted">
                      <i className="bi bi-chevron-right small"></i>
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
