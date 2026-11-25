import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { taskService } from '../../services/taskService';
import { Pagination } from '../../components/Pagination';
import { getTaskStatusBadgeClass } from '../tasks/TasksListPage';
import {
    TASK_STATUS_LABELS,
    type WarehouseTaskResponse,
    type WarehouseTaskStatus,
} from '../../types/task';
import type { AuthUserResponse } from '../../types/auth';
import {getErrorMessage} from "../../utils/errorUtils.ts";

interface TsdTasksListPageProps {
    user: AuthUserResponse;
}

export function TsdTasksListPage({ user }: TsdTasksListPageProps) {
    const [searchParams, setSearchParams] = useSearchParams();

    const currentPage = Number(searchParams.get('page')) || 1;
    const appliedStatus = (searchParams.get('status') as WarehouseTaskStatus) || 'CREATED';

    const [tasks, setTasks] = useState<WarehouseTaskResponse[]>([]);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [takingAll, setTakingAll] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [infoMessage, setInfoMessage] = useState<string | null>(null);

    const updateUrlParams = useCallback(
        (page: number, status: WarehouseTaskStatus) => {
            const params: Record<string, string> = {};
            if (page > 1) params.page = String(page);
            if (status !== 'CREATED') params.status = status;
            setSearchParams(params);
        },
        [setSearchParams]
    );

    const loadTasks = useCallback(async () => {
        setLoading(true);
        setErrorMessage(null);
        try {
            const data =
                appliedStatus === 'CREATED'
                    ? await taskService.getAll(currentPage, 20, 'createdAt', 'DESC', '', 'CREATED')
                    : await taskService.getByUser(user.username, [appliedStatus], currentPage, 20);

            if (data.content.length === 0 && currentPage > 1 && data.page.totalPages > 0) {
                updateUrlParams(data.page.totalPages, appliedStatus);
                return;
            }

            setTasks(data.content);
            setTotalPages(data.page.totalPages);
        } catch {
            setErrorMessage('Не удалось загрузить задачи');
        } finally {
            setLoading(false);
        }
    }, [appliedStatus, currentPage, user.username, updateUrlParams]);

    useEffect(() => {
        void loadTasks();
    }, [loadTasks]);

    const handleStatusChange = (newStatus: WarehouseTaskStatus) => {
        setInfoMessage(null);
        updateUrlParams(1, newStatus);
    };

    const handleTakeAll = async () => {
        setTakingAll(true);
        setErrorMessage(null);
        setInfoMessage(null);
        try {
            const res = await taskService.takeAll();
            setInfoMessage(`Взято задач: ${res.taken}`);
            updateUrlParams(1, 'ASSIGNED');
        } catch (err) {
            setErrorMessage(getErrorMessage(err, 'Не удалось взять задачи'));
        } finally {
            setTakingAll(false);
        }
    };

    return (
        <div className="card card-custom" style={{ minHeight: '75vh', display: 'flex', flexDirection: 'column' }}>
            <div className="p-3 border-bottom text-center">
                <h5 className="mb-0 text-dark fw-bold">Задачи</h5>
            </div>

            <div className="p-3 border-bottom">
                {errorMessage && <div className="alert alert-danger py-2 mb-2">{errorMessage}</div>}
                {infoMessage && <div className="alert alert-success py-2 mb-2">{infoMessage}</div>}

                <div className="d-flex gap-2 mb-2">
                    <select
                        className="form-select"
                        value={appliedStatus}
                        onChange={(e) => handleStatusChange(e.target.value as WarehouseTaskStatus)}
                        disabled={loading}
                        aria-label="Статус задач"
                    >
                        <option value="CREATED">Новые</option>
                        <option value="ASSIGNED">Мои</option>
                        <option value="IN_PROGRESS">В работе</option>
                    </select>

                    <Link
                        to="/tsd/tasks/route"
                        className="btn btn-outline-success d-flex align-items-center"
                        title="Построить маршрут"
                    >
                        <i className="bi bi-signpost-split"></i>
                    </Link>
                </div>

                <button
                    type="button"
                    onClick={handleTakeAll}
                    disabled={takingAll || loading}
                    className="btn btn-secondary w-100"
                >
                    <i className="bi bi-plus-lg me-1"></i>
                    {takingAll ? 'Назначение...' : 'Взять все задачи'}
                </button>
            </div>

            <div className="p-3 overflow-auto" style={{ flex: 1 }}>
                {loading ? (
                    <div className="text-center text-muted py-5">Загрузка...</div>
                ) : tasks.length === 0 ? (
                    <div className="text-center text-muted py-5">
                        <i className="bi bi-inbox" style={{ fontSize: '4rem' }}></i>
                        <p className="mt-2">Нет активных задач</p>
                    </div>
                ) : (
                    tasks.map((task) => (
                        <Link
                            key={task.id}
                            to={`/tsd/tasks/${task.id}`}
                            className="list-group-item list-group-item-action mb-2 rounded p-3 shadow-sm text-decoration-none d-block"
                        >
                            <div className="d-flex align-items-center">
                                <div className="bg-light rounded p-2 me-3">
                                    <i className="bi bi-box-seam text-secondary" style={{ fontSize: '1.5rem' }}></i>
                                </div>
                                <div className="flex-grow-1">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <strong className="text-dark">{task.productSku}</strong>
                                        <span className={getTaskStatusBadgeClass(task.status)}>
                                            {TASK_STATUS_LABELS[task.status] ?? task.status}
                                        </span>
                                    </div>
                                    <div className="mt-1 d-flex justify-content-between align-items-center">
                                        <small className="text-muted">
                                            <i className="bi bi-geo-alt me-1"></i>
                                            {task.sourceLocationCode || task.targetLocationCode || '—'}
                                        </small>
                                        <span className="badge bg-secondary">{task.plannedQuantity} шт.</span>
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
                        onPageChange={(page) => updateUrlParams(page, appliedStatus)}
                        disabled={loading}
                    />
                </div>
            )}
        </div>
    );
}
