import { useEffect, useState, useCallback, type SyntheticEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { taskService } from '../../services/taskService';
import { userService } from '../../services/userService';
import { useTaskActions } from '../../hooks/useTaskActions';
import { canManageCatalog } from '../../utils/permissions';
import { formatDateTime } from '../orders/OrdersListPage';
import { getTaskStatusBadgeClass } from './TasksListPage';
import { TASK_STATUS_LABELS, TASK_TYPE_LABELS, type WarehouseTaskResponse } from '../../types/task';
import type { UserResponse } from '../../types/user';
import type { AuthUserResponse } from '../../types/auth';

interface TaskViewPageProps {
  user: AuthUserResponse;
}

export function TaskViewPage({ user }: TaskViewPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [task, setTask] = useState<WarehouseTaskResponse | null>(null);
  const [operatorFullName, setOperatorFullName] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [operatorSearch, setOperatorSearch] = useState('');
  const [selectedOperator, setSelectedOperator] = useState('');
  const [userSuggestions, setUserSuggestions] = useState<UserResponse[]>([]);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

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

  useEffect(() => {
    const username = task?.assignedUsername;
    if (!username) {
      setOperatorFullName('');
      return;
    }

    let isCancelled = false;
    userService
      .getAll(1, 5, 'username', 'ASC', username)
      .then((usersPage) => {
        if (isCancelled) return;
        const exactUser = usersPage.content.find((u) => u.username === username);
        if (exactUser) {
          const fullName = [exactUser.firstName, exactUser.lastName].filter(Boolean).join(' ');
          setOperatorFullName(fullName);
        } else {
          setOperatorFullName('');
        }
      })
      .catch(() => {
        if (!isCancelled) setOperatorFullName('');
      });

    return () => {
      isCancelled = true;
    };
  }, [task?.assignedUsername]);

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
      <div className="container py-3">
        <div className="card card-custom p-4 text-center text-muted">Загрузка...</div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="container py-3">
        <div className="card card-custom p-4">
          <div className="alert alert-danger mb-3">{errorMessage || 'Задача не найдена'}</div>
          <div>
            <Link to={backToListUrl} className="btn btn-outline-secondary">
              <i className="bi bi-arrow-left me-1"></i> Назад к списку
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isUnfinished = task.status !== 'COMPLETED' && task.status !== 'CANCELLED';

  return (
    <div className="container py-3">
      <div className="card card-custom p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-4 mb-4 border-bottom">
          <div>
            <div className="d-flex flex-wrap align-items-center gap-3 mb-1">
              <h1 className="h4 mb-0 fw-bold text-dark">{task.taskNumber}</h1>
              <span
                className={`badge rounded-2 fw-medium px-2 py-1 d-inline-flex justify-content-center ${getTaskStatusBadgeClass(task.status)}`}
                style={{ minWidth: '104px', fontSize: '0.82rem' }}
              >
                {TASK_STATUS_LABELS[task.status] ?? task.status}
              </span>
            </div>
            <div className="text-secondary small">
              {TASK_TYPE_LABELS[task.type] ?? task.type} • {task.productSku}
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-stretch gap-2">
            <Link
              to={backToListUrl}
              className="btn btn-outline-secondary d-inline-flex align-items-center justify-content-center gap-2"
              style={{ width: '140px' }}
            >
              <i className="bi bi-arrow-left"></i>
              <span>Назад</span>
            </Link>

            {canManage && task.status === 'CREATED' && (
              <Link
                to={`/tasks/edit/${task.id}${listQueryString}`}
                className="btn btn-outline-secondary d-inline-flex align-items-center justify-content-center gap-2"
                style={{ width: '140px' }}
              >
                <i className="bi bi-pencil"></i>
                <span>Изменить</span>
              </Link>
            )}

            {task.status === 'ASSIGNED' && (
              <button
                type="button"
                className="btn btn-outline-success d-inline-flex align-items-center justify-content-center gap-2"
                style={{ width: '140px' }}
                onClick={handleStart}
                disabled={actionLoading}
              >
                <i className="bi bi-play-circle"></i>
                <span>В работу</span>
              </button>
            )}

            {isUnfinished && (
              <button
                type="button"
                className="btn btn-outline-danger d-inline-flex align-items-center justify-content-center gap-2"
                style={{ width: '140px' }}
                onClick={handleCancel}
                disabled={actionLoading}
              >
                <i className="bi bi-x-circle"></i>
                <span>Отменить</span>
              </button>
            )}
          </div>
        </div>

        {errorMessage && (
          <div className="alert alert-danger alert-dismissible fade show mb-4" role="alert">
            <i className="bi bi-exclamation-triangle me-2"></i> {errorMessage}
            <button
              type="button"
              className="btn-close"
              onClick={() => setErrorMessage(null)}
              aria-label="Закрыть"
            ></button>
          </div>
        )}

        {task.status === 'CREATED' && (
          <div className="mb-4 pb-4 border-bottom">
            <h2 className="h6 fw-bold text-dark mb-3">Назначение исполнителя</h2>
            <form
              onSubmit={handleAssign}
              className="position-relative"
              style={{ maxWidth: '540px' }}
            >
              <div className="d-flex gap-2">
                <div className="flex-grow-1 position-relative">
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
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && showUserDropdown && userSuggestions.length > 0) {
                        e.preventDefault();
                        const firstUser = userSuggestions[0];
                        setSelectedOperator(firstUser.username);
                        setOperatorSearch(firstUser.username);
                        setShowUserDropdown(false);
                      }
                    }}
                  />

                  {showUserDropdown && userSuggestions.length > 0 && (
                    <ul
                      className="list-group position-absolute w-100 shadow-sm mt-1"
                      style={{ zIndex: 1050, maxHeight: '200px', overflowY: 'auto' }}
                    >
                      {userSuggestions.map((u) => (
                        <li
                          key={u.id}
                          className="list-group-item list-group-item-action py-2 small"
                          style={{ cursor: 'pointer' }}
                          onMouseDown={() => {
                            setSelectedOperator(u.username);
                            setOperatorSearch(u.username);
                            setShowUserDropdown(false);
                          }}
                        >
                          <strong className="text-dark">{u.username}</strong>
                          {(u.firstName || u.lastName) &&
                            ` — ${[u.firstName, u.lastName].filter(Boolean).join(' ')}`}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-outline-success d-inline-flex align-items-center justify-content-center gap-2 px-3"
                  style={{ width: '140px' }}
                  disabled={actionLoading || !operatorSearch.trim()}
                >
                  <i className="bi bi-person-plus"></i>
                  <span>Назначить</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {task.status === 'IN_PROGRESS' && (
          <div className="mb-4 pb-4 border-bottom">
            <h2 className="h6 fw-bold text-dark mb-3">Подтверждение выполнения</h2>
            <form onSubmit={handleComplete} style={{ maxWidth: '460px' }}>
              <div className="d-flex align-items-stretch gap-2">
                <div className="input-group">
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Фактическое кол-во"
                    aria-label="Подтверждённое количество"
                    min={0}
                    max={task.plannedQuantity}
                    value={confirmedQuantity}
                    onChange={(e) => setConfirmedQuantity(e.target.value)}
                    disabled={actionLoading}
                  />
                  <span className="input-group-text bg-light text-muted">
                    из {task.plannedQuantity} шт.
                  </span>
                </div>

                <button
                  type="submit"
                  className="btn btn-outline-success d-inline-flex align-items-center justify-content-center gap-2 px-3"
                  style={{ width: '140px' }}
                  disabled={actionLoading}
                >
                  <i className="bi bi-check-circle"></i>
                  <span>Завершить</span>
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="mb-4 pb-4 border-bottom">
          <h2 className="h6 fw-bold text-dark mb-3">Параметры операции</h2>

          <div className="row g-3">
            <div className="col-6 col-md-4">
              <div className="text-muted small mb-1">Тип задачи</div>
              <div className="fw-medium text-dark">{TASK_TYPE_LABELS[task.type] ?? task.type}</div>
            </div>

            <div className="col-6 col-md-4">
              <div className="text-muted small mb-1">Товар (Артикул)</div>
              <div className="fw-bold text-dark">{task.productSku}</div>
            </div>

            <div className="col-6 col-md-4">
              <div className="text-muted small mb-1">Количество (план / факт)</div>
              <div className="fw-medium text-dark">
                <span>{task.plannedQuantity} шт.</span>
                {task.confirmedQuantity != null && (
                  <span className="text-success fw-semibold ms-2">
                    (подтверждено: {task.confirmedQuantity} шт.)
                  </span>
                )}
              </div>
            </div>

            <div className="col-6 col-md-4">
              <div className="text-muted small mb-1">Откуда (локация)</div>
              <div className="fw-medium text-dark">{task.sourceLocationCode || '—'}</div>
            </div>

            <div className="col-6 col-md-4">
              <div className="text-muted small mb-1">Куда (локация)</div>
              <div className="fw-medium text-dark">{task.targetLocationCode || '—'}</div>
            </div>

            <div className="col-6 col-md-4">
              <div className="text-muted small mb-1">Оператор</div>
              <div className="fw-medium text-dark">
                {task.assignedUsername ? (
                  <>
                    <span>{task.assignedUsername}</span>
                    {operatorFullName && (
                      <span className="text-secondary fw-normal ms-1">({operatorFullName})</span>
                    )}
                  </>
                ) : (
                  '—'
                )}
              </div>
            </div>

            <div className="col-6 col-md-4">
              <div className="text-muted small mb-1">Связанный заказ</div>
              <div className="fw-medium text-dark">
                {task.orderNumber ? (
                  <Link
                    to={`/orders/${task.orderNumber}`}
                    className="text-decoration-none fw-semibold text-success"
                  >
                    {task.orderNumber}
                  </Link>
                ) : (
                  '—'
                )}
              </div>
            </div>
          </div>
        </div>

        <div>
          <h2 className="h6 fw-bold text-dark mb-3">История выполнения</h2>

          <div className="row g-3">
            <div className="col-6 col-md-4">
              <div className="text-muted small mb-1">Время создания</div>
              <div className="fw-medium text-dark">
                {task.createdAt ? formatDateTime(task.createdAt) : '—'}
              </div>
            </div>

            <div className="col-6 col-md-4">
              <div className="text-muted small mb-1">Последнее обновление</div>
              <div className="fw-medium text-dark">
                {task.updatedAt ? formatDateTime(task.updatedAt) : '—'}
              </div>
            </div>

            <div className="col-6 col-md-4">
              <div className="text-muted small mb-1">Время завершения</div>
              <div className="fw-medium text-dark">
                {task.completedAt ? formatDateTime(task.completedAt) : '—'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
