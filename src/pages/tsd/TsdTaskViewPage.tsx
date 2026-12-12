import { useEffect, useState, useCallback, type SyntheticEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { taskService } from '../../services/taskService';
import { useTaskActions } from '../../hooks/useTaskActions';
import { getTaskStatusBadgeClass } from '../tasks/TasksListPage';
import { TASK_STATUS_LABELS, TASK_TYPE_LABELS, type WarehouseTaskResponse } from '../../types/task';
import type { AuthUserResponse } from '../../types/auth';

interface TsdTaskViewPageProps {
  user: AuthUserResponse;
}

export function TsdTaskViewPage({ user }: TsdTaskViewPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const location = useLocation();
  const backUrl = (location.state as { from?: string } | null)?.from || '/tsd/tasks';
  const [task, setTask] = useState<WarehouseTaskResponse | null>(null);
  const [confirmedQuantity, setConfirmedQuantity] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { actionLoading, assignUser, handleStart, completeTask, handleCancel } = useTaskActions({
    task,
    onTaskUpdated: setTask,
    onAfterComplete: () => navigate(backUrl),
    onAfterCancel: () => navigate(backUrl),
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
        <Link
          to={backUrl}
          className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1 px-3"
        >
          <i className="bi bi-arrow-left"></i>
          <span>Назад</span>
        </Link>
      </div>
    );
  }

  const isUnfinished = task.status !== 'COMPLETED' && task.status !== 'CANCELLED';

  return (
    <div className="container py-3" style={{ maxWidth: '600px' }}>
      <div className="card card-custom p-3 p-sm-4">
        <div className="d-flex justify-content-between align-items-center gap-2 pb-3 mb-3 border-bottom">
          <div className="d-flex flex-wrap align-items-center gap-2">
            <h1 className="h5 mb-0 fw-bold text-dark d-flex align-items-center gap-2">
              <i className="bi bi-check2-square text-success"></i>
              <span>{task.taskNumber}</span>
            </h1>
            <span
              className={`badge rounded-2 fw-medium px-2 py-1 d-inline-flex justify-content-center ${getTaskStatusBadgeClass(task.status)}`}
              style={{ minWidth: '96px', fontSize: '0.8rem' }}
            >
              {TASK_STATUS_LABELS[task.status] ?? task.status}
            </span>
          </div>

          <Link
            to={backUrl}
            className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1 px-3"
          >
            <i className="bi bi-arrow-left"></i>
            <span>Назад</span>
          </Link>
        </div>
        {errorMessage && (
          <div className="alert alert-danger alert-dismissible fade show py-2 mb-3" role="alert">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {errorMessage}
            <button
              type="button"
              className="btn-close"
              onClick={() => setErrorMessage(null)}
              aria-label="Закрыть"
            ></button>
          </div>
        )}
        <div className="bg-white rounded-3 p-3 border mb-4">
          <div className="row g-3">
            <div className="col-6">
              <div className="text-muted small mb-1">Тип операции</div>
              <div className="text-dark fw-medium">{TASK_TYPE_LABELS[task.type] ?? task.type}</div>
            </div>

            <div className="col-6">
              <div className="text-muted small mb-1">Товар</div>
              <div className="text-dark fw-bold">{task.productSku}</div>
            </div>

            <div className="col-6">
              <div className="text-muted small mb-1">План</div>
              <div className="text-dark fw-medium">{task.plannedQuantity} шт.</div>
            </div>

            <div className="col-6">
              <div className="text-muted small mb-1">Выполнено</div>
              <div className="text-dark fw-medium">
                {task.confirmedQuantity != null ? `${task.confirmedQuantity} шт.` : '—'}
              </div>
            </div>

            <div className="col-6">
              <div className="text-muted small mb-1">Откуда</div>
              <div className="text-dark fw-medium">{task.sourceLocationCode || '—'}</div>
            </div>

            <div className="col-6">
              <div className="text-muted small mb-1">Куда</div>
              <div className="text-dark fw-medium">{task.targetLocationCode || '—'}</div>
            </div>

            <div className="col-6">
              <div className="text-muted small mb-1">Оператор</div>
              <div className="text-dark fw-medium">{task.assignedUsername || '—'}</div>
            </div>

            <div className="col-6">
              <div className="text-muted small mb-1">Заказ</div>
              <div className="text-dark fw-medium">{task.orderNumber || '—'}</div>
            </div>
          </div>
        </div>{' '}
        <div className="d-flex flex-column gap-2">
          {task.status === 'CREATED' && (
            <button
              type="button"
              onClick={() => void assignUser(user.username)}
              disabled={actionLoading}
              className="btn btn-outline-success w-100 py-2 d-inline-flex align-items-center justify-content-center gap-2 fw-medium"
            >
              <i className="bi bi-plus-circle"></i>
              <span>Взять задачу</span>
            </button>
          )}

          {task.status === 'ASSIGNED' && (
            <button
              type="button"
              onClick={handleStart}
              disabled={actionLoading}
              className="btn btn-outline-success w-100 py-2 d-inline-flex align-items-center justify-content-center gap-2 fw-medium"
            >
              <i className="bi bi-play-circle"></i>
              <span>Начать выполнение</span>
            </button>
          )}

          {task.status === 'IN_PROGRESS' && (
            <form onSubmit={handleComplete}>
              <label className="form-label small text-muted mb-1" htmlFor="confirmedQuantity">
                Подтверждённое количество (макс. {task.plannedQuantity} шт.)
              </label>
              <div className="input-group">
                <input
                  id="confirmedQuantity"
                  type="number"
                  className="form-control"
                  placeholder="Кол-во"
                  aria-label="Кол-во"
                  min={0}
                  max={task.plannedQuantity}
                  value={confirmedQuantity}
                  onChange={(e) => setConfirmedQuantity(e.target.value)}
                  disabled={actionLoading}
                  required
                />
                <button
                  type="submit"
                  className="btn btn-outline-success px-4 d-inline-flex align-items-center gap-2 fw-medium"
                  disabled={actionLoading}
                >
                  <i className="bi bi-check-circle"></i>
                  <span>Завершить</span>
                </button>
              </div>
            </form>
          )}

          {isUnfinished && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={actionLoading}
              className="btn btn-outline-danger w-100 mt-1 d-inline-flex align-items-center justify-content-center gap-2"
            >
              <i className="bi bi-x-circle"></i>
              <span>Отменить задачу</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
