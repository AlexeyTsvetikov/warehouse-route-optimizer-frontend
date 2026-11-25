import { useEffect, useState, useCallback, type SyntheticEvent } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { taskService } from '../../services/taskService';
import { userService } from '../../services/userService';
import { useTaskActions } from '../../hooks/useTaskActions';
import { canManageCatalog } from '../../utils/permissions';
import { formatDateTime } from '../orders/OrdersListPage';
import { getTaskStatusBadgeClass } from './TasksListPage';
import {
    TASK_STATUS_LABELS,
    TASK_TYPE_LABELS,
    type WarehouseTaskResponse,
} from '../../types/task';
import type { UserResponse } from '../../types/user';
import type { AuthUserResponse } from '../../types/auth';

interface TaskViewPageProps {
    user: AuthUserResponse;
}

export function TaskViewPage({ user }: TaskViewPageProps) {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();

    const [activeTab, setActiveTab] = useState<'main' | 'details'>(
        location.hash === '#details' ? 'details' : 'main'
    );

    const [task, setTask] = useState<WarehouseTaskResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Поиск оператора для назначения
    const [operatorSearch, setOperatorSearch] = useState('');
    const [selectedOperator, setSelectedOperator] = useState('');
    const [userSuggestions, setUserSuggestions] = useState<UserResponse[]>([]);
    const [showUserDropdown, setShowUserDropdown] = useState(false);

    // Количество при завершении
    const [confirmedQuantity, setConfirmedQuantity] = useState('');

    const canManage = canManageCatalog(user);

    const listQueryString = searchParams.toString() ? `?${searchParams.toString()}` : '';
    const backToListUrl = `/tasks${listQueryString}`;

    const { actionLoading, assignUser, handleStart, completeTask, handleCancel } = useTaskActions({
        task,
        onTaskUpdated: setTask,
        onAfterCancel: () => navigate(backToListUrl),
        setErrorMessage,
    });

    useEffect(() => {
        if (location.hash === '#details') {
            setActiveTab('details');
        }
    }, [location.hash]);

    const loadTask = useCallback(async () => {
        if (!id) return;
        setLoading(true);
        setErrorMessage(null);
        try {
            const data = await taskService.getById(Number(id));
            setTask(data);
            setConfirmedQuantity(String(data.plannedQuantity));
        } catch {
            setErrorMessage('Не удалось загрузить данные задачи');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        void loadTask();
    }, [loadTask]);

    // Живой поиск оператора
    useEffect(() => {
        const trimmed = operatorSearch.trim();
        if (!trimmed || trimmed === selectedOperator) {
            setUserSuggestions([]);
            return;
        }

        const timer = setTimeout(() => {
            userService
                .getAll(1, 20, 'username', 'ASC', trimmed)
                .then((data) => {
                    setUserSuggestions(data.content);
                    setShowUserDropdown(true);
                })
                .catch(() => setUserSuggestions([]));
        }, 300);

        return () => clearTimeout(timer);
    }, [operatorSearch, selectedOperator]);

    const handleAssign = async (e: SyntheticEvent) => {
        e.preventDefault();
        const username = selectedOperator || operatorSearch.trim();
        const success = await assignUser(username, 'Не выбран оператор.');
        if (success) {
            setOperatorSearch('');
            setSelectedOperator('');
        }
    };

    const handleComplete = (e: SyntheticEvent) => {
        e.preventDefault();
        void completeTask(confirmedQuantity);
    };

    if (loading) {
        return (
            <div className="container">
                <div className="card card-custom p-4 text-center text-muted">Загрузка...</div>
            </div>
        );
    }

    if (!task) {
        return (
            <div className="container">
                <div className="card card-custom p-4">
                    <div className="alert alert-danger">{errorMessage || 'Задача не найдена'}</div>
                    <Link to={backToListUrl} className="btn btn-outline-secondary">
                        <i className="bi bi-arrow-left me-1"></i> Назад к списку
                    </Link>
                </div>
            </div>
        );
    }

    const isUnfinished = task.status !== 'COMPLETED' && task.status !== 'CANCELLED';

    return (
        <div className="container">
            <div className="card card-custom p-4">
                <h1 className="text-center mb-4">
                    <i className="bi bi-check2-square me-2"></i> Задача {task.taskNumber}
                </h1>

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

                <ul className="nav nav-tabs mb-3" role="tablist" style={{ display: 'flex', borderBottom: 'none' }}>
                    <li className="nav-item flex-fill text-center">
                        <button
                            type="button"
                            className={`nav-link w-100 ${activeTab === 'main' ? 'active' : ''}`}
                            style={{
                                backgroundColor: activeTab === 'main' ? '#6c757d' : '#f8f9fa',
                                borderColor: activeTab === 'main' ? '#6c757d' : '#dee2e6',
                                color: activeTab === 'main' ? '#fff' : '#495057',
                                fontWeight: 500,
                            }}
                            onClick={() => setActiveTab('main')}
                        >
                            Основное
                        </button>
                    </li>
                    <li className="nav-item flex-fill text-center">
                        <button
                            type="button"
                            className={`nav-link w-100 ${activeTab === 'details' ? 'active' : ''}`}
                            style={{
                                backgroundColor: activeTab === 'details' ? '#6c757d' : '#f8f9fa',
                                borderColor: activeTab === 'details' ? '#6c757d' : '#dee2e6',
                                color: activeTab === 'details' ? '#fff' : '#495057',
                                fontWeight: 500,
                            }}
                            onClick={() => setActiveTab('details')}
                        >
                            Детали
                        </button>
                    </li>
                </ul>

                {activeTab === 'main' ? (
                    <div>
                        <table className="table table-bordered" style={{ tableLayout: 'fixed' }}>
                            <tbody>
                            <tr>
                                <th style={{ width: '50%' }}>Тип задачи</th>
                                <td style={{ width: '50%' }}>{TASK_TYPE_LABELS[task.type] ?? task.type}</td>
                            </tr>
                            <tr>
                                <th>Статус</th>
                                <td>
                                        <span className={getTaskStatusBadgeClass(task.status)}>
                                            {TASK_STATUS_LABELS[task.status] ?? task.status}
                                        </span>
                                </td>
                            </tr>
                            <tr>
                                <th>Товар (SKU)</th>
                                <td>{task.productSku}</td>
                            </tr>
                            <tr>
                                <th>Плановое количество</th>
                                <td>{task.plannedQuantity}</td>
                            </tr>
                            <tr>
                                <th>Подтверждённое количество</th>
                                <td>{task.confirmedQuantity ?? '—'}</td>
                            </tr>
                            <tr>
                                <th>Оператор</th>
                                <td>{task.assignedUsername || '—'}</td>
                            </tr>
                            <tr>
                                <th>Заказ</th>
                                <td>{task.orderNumber || '—'}</td>
                            </tr>
                            <tr>
                                <th>Откуда (локация)</th>
                                <td>{task.sourceLocationCode || '—'}</td>
                            </tr>
                            <tr>
                                <th>Куда (локация)</th>
                                <td>{task.targetLocationCode || '—'}</td>
                            </tr>
                            </tbody>
                        </table>

                        <div>
                            {task.status === 'CREATED' && (
                                <form onSubmit={handleAssign} className="position-relative">
                                    <div className="input-group">
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={operatorSearch}
                                            onChange={(e) => {
                                                setOperatorSearch(e.target.value);
                                                setSelectedOperator('');
                                            }}
                                            onFocus={() => userSuggestions.length > 0 && setShowUserDropdown(true)}
                                            onBlur={() => setTimeout(() => setShowUserDropdown(false), 150)}
                                            placeholder="Начните вводить логин оператора..."
                                            aria-label="Назначить оператора"
                                            autoComplete="off"
                                            disabled={actionLoading}
                                        />
                                        <button
                                            type="submit"
                                            className="btn btn-secondary"
                                            disabled={actionLoading}
                                        >
                                            <i className="bi bi-person-plus me-1"></i> Назначить
                                        </button>
                                    </div>

                                    {showUserDropdown && userSuggestions.length > 0 && (
                                        <ul
                                            className="list-group position-absolute w-100 shadow-sm"
                                            style={{ zIndex: 1000, maxHeight: '200px', overflowY: 'auto' }}
                                        >
                                            {userSuggestions.map((u) => (
                                                <li
                                                    key={u.id}
                                                    className="list-group-item list-group-item-action"
                                                    style={{ cursor: 'pointer' }}
                                                    onMouseDown={() => {
                                                        setSelectedOperator(u.username);
                                                        setOperatorSearch(u.username);
                                                        setShowUserDropdown(false);
                                                    }}
                                                >
                                                    <strong>{u.username}</strong>
                                                    {(u.firstName || u.lastName) &&
                                                        ` (${[u.firstName, u.lastName].filter(Boolean).join(' ')})`}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </form>
                            )}

                            <div className="d-flex flex-wrap gap-2 mt-4">
                                {task.status === 'ASSIGNED' && (
                                    <button
                                        type="button"
                                        className="btn btn-secondary flex-fill"
                                        onClick={handleStart}
                                        disabled={actionLoading}
                                    >
                                        <i className="bi bi-play-fill me-1"></i> Старт
                                    </button>
                                )}

                                {task.status === 'IN_PROGRESS' && (
                                    <form onSubmit={handleComplete} className="flex-fill">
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
                                            <button
                                                type="submit"
                                                className="btn btn-success"
                                                disabled={actionLoading}
                                            >
                                                <i className="bi bi-check-lg me-1"></i> Завершить
                                            </button>
                                        </div>
                                    </form>
                                )}

                                {canManage && task.status === 'CREATED' && (
                                    <Link
                                        to={`/tasks/edit/${task.id}${listQueryString}`}
                                        className="btn btn-secondary flex-fill text-center"
                                    >
                                        <i className="bi bi-pencil-square me-1"></i> Редактировать
                                    </Link>
                                )}

                                {isUnfinished && (
                                    <button
                                        type="button"
                                        className="btn btn-secondary flex-fill"
                                        onClick={handleCancel}
                                        disabled={actionLoading}
                                    >
                                        <i className="bi bi-x-lg me-1"></i> Отменить
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="d-flex mt-3">
                            <Link to={backToListUrl} className="btn btn-outline-secondary w-100">
                                <i className="bi bi-arrow-left me-1"></i> Назад к списку
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div>
                        <table className="table table-bordered" style={{ tableLayout: 'fixed' }}>
                            <tbody>
                            <tr>
                                <th style={{ width: '50%' }}>ID задачи</th>
                                <td style={{ width: '50%' }}>{task.id}</td>
                            </tr>
                            <tr>
                                <th>Номер задачи</th>
                                <td>{task.taskNumber}</td>
                            </tr>
                            <tr>
                                <th>Время создания</th>
                                <td>{formatDateTime(task.createdAt)}</td>
                            </tr>
                            <tr>
                                <th>Время обновления</th>
                                <td>{task.updatedAt ? formatDateTime(task.updatedAt) : '—'}</td>
                            </tr>
                            <tr>
                                <th>Время завершения</th>
                                <td>{task.completedAt ? formatDateTime(task.completedAt) : '—'}</td>
                            </tr>
                            </tbody>
                        </table>

                        <div className="d-flex mt-3">
                            <Link to={backToListUrl} className="btn btn-outline-secondary w-100">
                                <i className="bi bi-arrow-left me-1"></i> Назад к списку
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}