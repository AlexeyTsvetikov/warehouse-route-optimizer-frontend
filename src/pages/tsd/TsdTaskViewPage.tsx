import { useEffect, useState, useCallback, type SyntheticEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { taskService } from '../../services/taskService';
import { useTaskActions } from '../../hooks/useTaskActions';
import { getTaskStatusBadgeClass } from '../tasks/TasksListPage';
import {
    TASK_STATUS_LABELS,
    TASK_TYPE_LABELS,
    type WarehouseTaskResponse,
} from '../../types/task';
import type { AuthUserResponse } from '../../types/auth';

interface TsdTaskViewPageProps {
    user: AuthUserResponse;
}

export function TsdTaskViewPage({ user }: TsdTaskViewPageProps) {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [task, setTask] = useState<WarehouseTaskResponse | null>(null);
    const [confirmedQuantity, setConfirmedQuantity] = useState('');
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const { actionLoading, assignUser, handleStart, completeTask, handleCancel } = useTaskActions({
        task,
        onTaskUpdated: setTask,
        onAfterComplete: () => navigate('/tsd/tasks'),
        onAfterCancel: () => navigate('/tsd/tasks'),
        setErrorMessage,
    });

    const loadTask = useCallback(async () => {
        if (!id) return;
        setLoading(true);
        setErrorMessage(null);
        try {
            const data = await taskService.getById(Number(id));
            setTask(data);
            setConfirmedQuantity(String(data.plannedQuantity));
        } catch {
            setErrorMessage('Не удалось загрузить задачу');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        void loadTask();
    }, [loadTask]);

    const handleComplete = (e: SyntheticEvent) => {
        e.preventDefault();
        void completeTask(confirmedQuantity);
    };

    if (loading) {
        return <div className="card card-custom p-4 text-center text-muted">Загрузка...</div>;
    }

    if (!task) {
        return (
            <div className="card card-custom p-4">
                <div className="alert alert-danger">{errorMessage || 'Задача не найдена'}</div>
                <Link to="/tsd/tasks" className="btn btn-outline-secondary w-100">
                    <i className="bi bi-arrow-left me-1"></i> Назад
                </Link>
            </div>
        );
    }

    const isUnfinished = task.status !== 'COMPLETED' && task.status !== 'CANCELLED';

    return (
        <div>
            {errorMessage && (
                <div className="alert alert-danger alert-dismissible fade show" role="alert">
                    <i className="bi bi-exclamation-triangle me-1"></i> {errorMessage}
                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setErrorMessage(null)}
                        aria-label="Закрыть"
                    ></button>
                </div>
            )}

            <div className="card card-custom p-4">
                <h4 className="text-center mb-3">
                    <i className="bi bi-check2-square me-2"></i> {task.taskNumber}
                </h4>

                <div className="bg-white rounded p-3 shadow-sm border-0 mb-3">
                    <div className="border-bottom pb-2 mb-3">
                        <small className="text-muted d-block" style={{ fontSize: '0.7rem', letterSpacing: '0.05rem' }}>
                            Статус
                        </small>
                        <span className={`${getTaskStatusBadgeClass(task.status)} d-inline-block mt-1`}>
                            {TASK_STATUS_LABELS[task.status] ?? task.status}
                        </span>
                    </div>

                    <div className="row g-3">
                        <div className="col-6">
                            <label className="text-muted small d-block">Тип</label>
                            <div className="text-dark fw-medium">{TASK_TYPE_LABELS[task.type] ?? task.type}</div>
                        </div>
                        <div className="col-6">
                            <label className="text-muted small d-block">Товар</label>
                            <div className="text-dark fw-medium">{task.productSku}</div>
                        </div>
                        <div className="col-6">
                            <label className="text-muted small d-block">Количество</label>
                            <div className="text-dark fw-medium">{task.plannedQuantity}</div>
                        </div>
                        <div className="col-6">
                            <label className="text-muted small d-block">Выполнено</label>
                            <div className="text-dark fw-medium">{task.confirmedQuantity ?? '—'}</div>
                        </div>
                        <div className="col-6">
                            <label className="text-muted small d-block">Откуда</label>
                            <div className="text-dark fw-medium">{task.sourceLocationCode || '—'}</div>
                        </div>
                        <div className="col-6">
                            <label className="text-muted small d-block">Куда</label>
                            <div className="text-dark fw-medium">{task.targetLocationCode || '—'}</div>
                        </div>
                        <div className="col-6">
                            <label className="text-muted small d-block">Оператор</label>
                            <div className="text-dark fw-medium">{task.assignedUsername || '—'}</div>
                        </div>
                        <div className="col-6">
                            <label className="text-muted small d-block">Заказ</label>
                            <div className="text-dark fw-medium">{task.orderNumber || '—'}</div>
                        </div>
                    </div>
                </div>

                <div className="d-flex flex-column gap-2 mt-2">
                    {task.status === 'CREATED' && (
                        <button
                            type="button"
                            onClick={() => void assignUser(user.username)}
                            disabled={actionLoading}
                            className="btn btn-primary w-100"
                        >
                            <i className="bi bi-plus-lg me-1"></i> Взять
                        </button>
                    )}

                    {task.status === 'ASSIGNED' && (
                        <button
                            type="button"
                            onClick={handleStart}
                            disabled={actionLoading}
                            className="btn btn-secondary w-100"
                        >
                            <i className="bi bi-play-fill me-1"></i> Старт
                        </button>
                    )}

                    {task.status === 'IN_PROGRESS' && (
                        <form onSubmit={handleComplete}>
                            <div className="input-group">
                                <input
                                    type="number"
                                    className="form-control"
                                    placeholder="Кол-во"
                                    aria-label="Кол-во"
                                    min={0}
                                    max={task.plannedQuantity}
                                    value={confirmedQuantity}
                                    onChange={(e) => setConfirmedQuantity(e.target.value)}
                                    disabled={actionLoading}
                                />
                                <button type="submit" className="btn btn-success" disabled={actionLoading}>
                                    <i className="bi bi-check-lg me-1"></i> Завершить
                                </button>
                            </div>
                        </form>
                    )}

                    {isUnfinished && (
                        <button
                            type="button"
                            onClick={handleCancel}
                            disabled={actionLoading}
                            className="btn btn-outline-danger w-100"
                        >
                            <i className="bi bi-x-lg me-1"></i> Отменить
                        </button>
                    )}
                </div>

                <Link to="/tsd/tasks" className="btn btn-outline-secondary w-100 mt-3">
                    <i className="bi bi-arrow-left me-1"></i> Назад
                </Link>
            </div>
        </div>
    );
}
