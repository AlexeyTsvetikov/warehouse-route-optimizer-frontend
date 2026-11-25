import {useEffect, useState, useCallback, type SyntheticEvent} from 'react';
import {Link, useNavigate, useSearchParams} from 'react-router-dom';
import {taskService} from '../../services/taskService';
import {canManageCatalog} from '../../utils/permissions';
import {Pagination} from '../../components/Pagination';
import {formatDateTime} from '../orders/OrdersListPage';
import {
    ALL_TASK_STATUSES,
    TASK_STATUS_LABELS,
    TASK_TYPE_LABELS,
    type WarehouseTaskResponse,
    type WarehouseTaskStatus,
} from '../../types/task';
import type {AuthUserResponse} from '../../types/auth';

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

export function TasksListPage({user}: TasksListPageProps) {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const currentPage = Number(searchParams.get('page')) || 1;
    const appliedSearch = searchParams.get('search') || '';
    const appliedStatus = (searchParams.get('status') as WarehouseTaskStatus) || '';

    const [tasks, setTasks] = useState<WarehouseTaskResponse[]>([]);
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

        const fetchTasks = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await taskService.getAll(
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
                    <i className="bi bi-check2-square me-2"></i> Задачи на складе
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
                            {ALL_TASK_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                    {TASK_STATUS_LABELS[s]} ({s})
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
                                placeholder="Поиск по номеру, типу операции, товару или заказу..."
                                aria-label="Поиск задач"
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
                            <Link to={`/tasks/create${currentQueryString}`} className="btn btn-success w-100">
                                <i className="bi bi-plus-lg me-1"></i> Добавить
                            </Link>
                        </div>
                    )}
                </div>

                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead className="table-light">
                        <tr style={{backgroundColor: '#e8f5e9'}}>
                            <th>
                                <i className="bi bi-hash me-1"></i> Номер
                            </th>
                            <th>
                                <i className="bi bi-tag me-1"></i> Тип
                            </th>
                            <th>
                                <i className="bi bi-box-seam me-1"></i> Товар (SKU)
                            </th>
                            <th>
                                <i className="bi bi-123 me-1"></i> Кол-во
                            </th>
                            <th>
                                <i className="bi bi-person me-1"></i> Оператор
                            </th>
                            <th>
                                <i className="bi bi-truck me-1"></i> Заказ
                            </th>
                            <th>
                                <i className="bi bi-calendar-date me-1"></i> Создана
                            </th>
                            <th>
                                <i className="bi bi-info-circle me-1"></i> Статус
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={8} className="text-center py-4 text-muted">
                                    Загрузка...
                                </td>
                            </tr>
                        ) : tasks.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="text-center text-muted py-4">
                                    <i className="bi bi-inbox me-1"></i> Задачи не найдены
                                </td>
                            </tr>
                        ) : (
                            tasks.map((task) => (
                                <tr
                                    key={task.id}
                                    onClick={() => navigate(`/tasks/${task.id}${currentQueryString}`)}
                                    style={{cursor: 'pointer'}}
                                >
                                    <td className="fw-bold">{task.taskNumber}</td>
                                    <td>{TASK_TYPE_LABELS[task.type] ?? task.type}</td>
                                    <td>{task.productSku}</td>
                                    <td>{task.plannedQuantity}</td>
                                    <td>{task.assignedUsername || '—'}</td>
                                    <td>{task.orderNumber || '—'}</td>
                                    <td>{formatDateTime(task.createdAt)}</td>
                                    <td>
                                            <span className={getTaskStatusBadgeClass(task.status)}>
                                                {TASK_STATUS_LABELS[task.status] ?? task.status}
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
