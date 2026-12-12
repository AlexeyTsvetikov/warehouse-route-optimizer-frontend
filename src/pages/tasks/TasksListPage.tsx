import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { taskService } from '../../services/taskService';
import { useFilteredList } from '../../hooks/useFilteredList';
import { SortableHeader } from '../../components/SortableHeader';
import { canManageCatalog } from '../../utils/permissions';
import { Pagination } from '../../components/Pagination';
import { formatDateTime } from '../orders/OrdersListPage';
import {
  ALL_TASK_STATUSES,
  TASK_STATUS_LABELS,
  TASK_TYPE_LABELS,
  type WarehouseTaskResponse,
  type WarehouseTaskStatus,
} from '../../types/task';
import type { AuthUserResponse } from '../../types/auth';

interface TasksListPageProps {
  user: AuthUserResponse;
}

export function getTaskStatusBadgeClass(status: WarehouseTaskStatus): string {
  switch (status) {
    case 'CREATED':
      return 'badge-new';
    case 'ASSIGNED':
      return 'badge-assigned';
    case 'IN_PROGRESS':
      return 'badge-processing';
    case 'COMPLETED':
      return 'badge-completed';
    case 'CANCELLED':
    default:
      return 'badge-cancelled';
  }
}

const mapSearchQuery = (query: string): string => {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return '';

  const matchedEntry = Object.entries(TASK_TYPE_LABELS).find(([, label]) =>
    label.toLowerCase().includes(normalized)
  );

  return matchedEntry ? matchedEntry[0] : query.trim();
};

export function TasksListPage({ user }: TasksListPageProps) {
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

  const [tasks, setTasks] = useState<WarehouseTaskResponse[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const canManage = canManageCatalog(user);

  useEffect(() => {
    let isCancelled = false;

    const fetchTasks = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await taskService.getAll(
          currentPage,
          10,
          appliedSort,
          appliedOrder,
          mapSearchQuery(appliedSearch),
          appliedStatus as WarehouseTaskStatus
        );
        if (isCancelled) return;

        if (data.content.length === 0 && currentPage > 1 && data.page.totalPages > 0) {
          updateUrlParams(data.page.totalPages, appliedSearch, appliedStatus);
          return;
        }

        setTasks(data.content);
        setTotalPages(data.page.totalPages);
      } catch {
        if (!isCancelled) {
          setError('Не удалось загрузить список задач');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    void fetchTasks();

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
            <i className="bi bi-check2-square text-success fs-5"></i>
            <span>Задачи на складе</span>
          </h1>

          {canManage && (
            <Link
              to={`/tasks/create${currentQueryString}`}
              className="btn btn-success d-inline-flex align-items-center gap-2 px-3"
            >
              <i className="bi bi-plus-circle"></i>
              <span>Добавить задачу</span>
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
              {ALL_TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {TASK_STATUS_LABELS[s]}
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
                  placeholder="Поиск по номеру, типу операции, товару или заказу..."
                  aria-label="Поиск задач"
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
                  field="taskNumber"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '13%' }}
                />
                <SortableHeader
                  label="Тип"
                  field="type"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '14%' }}
                />
                <SortableHeader
                  label="Товар (SKU)"
                  field="product.sku"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '15%' }}
                />
                <SortableHeader
                  label="Кол-во"
                  field="plannedQuantity"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  className="text-end pe-4"
                  style={{ width: '10%' }}
                />
                <SortableHeader
                  label="Оператор"
                  field="assignedUser.username"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '13%' }}
                />
                <SortableHeader
                  label="Заказ"
                  field="order.orderNumber"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '11%' }}
                />
                <SortableHeader
                  label="Создана"
                  field="createdAt"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '12%' }}
                />
                <SortableHeader
                  label="Статус"
                  field="status"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  className="text-center"
                  style={{ width: '10%' }}
                />
                <th style={{ width: '2%' }}></th>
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
                    <td className="text-end pe-4">
                      <span className="placeholder col-5 rounded"></span>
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
                      <span className="placeholder col-8 rounded"></span>
                    </td>
                    <td></td>
                  </tr>
                ))
              ) : tasks.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-5 text-muted">
                    <i className="bi bi-inbox fs-2 d-block mb-2"></i>
                    Задачи не найдены
                  </td>
                </tr>
              ) : (
                tasks.map((task) => (
                  <tr
                    key={task.id}
                    onClick={() => navigate(`/tasks/${task.id}${currentQueryString}`)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="fw-bold text-dark">{task.taskNumber}</td>
                    <td>{TASK_TYPE_LABELS[task.type] ?? task.type}</td>
                    <td className="fw-medium text-dark">{task.productSku}</td>
                    <td className="text-end pe-4">{task.plannedQuantity}</td>
                    <td>{task.assignedUsername || '—'}</td>
                    <td className="text-secondary">{task.orderNumber || '—'}</td>
                    <td className="text-secondary small">
                      {task.createdAt ? formatDateTime(task.createdAt) : '—'}
                    </td>
                    <td className="text-center">
                      <span
                        className={`badge rounded-2 fw-medium px-2 py-1 d-inline-flex justify-content-center ${getTaskStatusBadgeClass(task.status)}`}
                        style={{ minWidth: '104px', fontSize: '0.82rem' }}
                      >
                        {TASK_STATUS_LABELS[task.status] ?? task.status}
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
