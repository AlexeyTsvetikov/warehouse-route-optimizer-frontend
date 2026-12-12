import { useEffect, useState, useCallback, type SyntheticEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { taskService } from '../../services/taskService';
import { productService } from '../../services/productService';
import { locationService } from '../../services/locationService';
import { userService } from '../../services/userService';
import { orderService } from '../../services/orderService';
import { AsyncSearchInput, type SearchOption } from '../../components/AsyncSearchInput';
import {
  ALL_TASK_TYPES,
  TASK_TYPE_LABELS,
  type WarehouseTaskRequest,
  type WarehouseTaskType,
} from '../../types/task';
import { getErrorMessage } from '../../utils/errorUtils.ts';
import { LOCATION_TYPE_LABELS } from '../../types/location.ts';

export function TaskFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const queryString = searchParams.toString() ? `?${searchParams.toString()}` : '';
  const backUrl = isEdit ? `/tasks/${id}${queryString}` : `/tasks${queryString}`;

  const [type, setType] = useState<WarehouseTaskType>('PICKING');
  const [productSku, setProductSku] = useState('');
  const [plannedQuantity, setPlannedQuantity] = useState('1');
  const [sourceLocationCode, setSourceLocationCode] = useState('');
  const [targetLocationCode, setTargetLocationCode] = useState('');
  const [assignedUsername, setAssignedUsername] = useState('');
  const [orderNumber, setOrderNumber] = useState('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit && id) {
      setLoading(true);
      taskService
        .getById(Number(id))
        .then((task) => {
          setType(task.type);
          setProductSku(task.productSku);
          setPlannedQuantity(String(task.plannedQuantity));
          setSourceLocationCode(task.sourceLocationCode || '');
          setTargetLocationCode(task.targetLocationCode || '');
          setAssignedUsername(task.assignedUsername || '');
          setOrderNumber(task.orderNumber || '');
        })
        .catch(() => setErrorMessage('Задача не найдена'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const loadProducts = useCallback(async (query: string): Promise<SearchOption[]> => {
    const page = await productService.getAll(1, 20, 'sku', 'ASC', query);
    return page.content.map((p) => ({
      value: p.sku,
      label: p.sku,
      subLabel: p.name,
    }));
  }, []);

  const loadLocations = useCallback(async (query: string): Promise<SearchOption[]> => {
    const page = await locationService.getAll(1, 20, 'code', 'ASC', query);
    return page.content.map((loc) => ({
      value: loc.code,
      label: loc.code,
      subLabel: LOCATION_TYPE_LABELS[loc.type] ?? loc.type,
    }));
  }, []);

  const loadUsers = useCallback(async (query: string): Promise<SearchOption[]> => {
    const page = await userService.getAll(1, 20, 'username', 'ASC', query);
    return page.content.map((u) => {
      const fullName = [u.firstName, u.lastName].filter(Boolean).join(' ');
      return {
        value: u.username,
        label: u.username,
        subLabel: fullName || undefined,
      };
    });
  }, []);

  const loadOrders = useCallback(async (query: string): Promise<SearchOption[]> => {
    const page = await orderService.getAll(1, 20, 'createdAt', 'DESC', query);
    return page.content.map((o) => ({
      value: o.orderNumber,
      label: o.orderNumber,
      subLabel: o.customerName || undefined,
    }));
  }, []);

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    const payload: WarehouseTaskRequest = {
      type,
      productSku: productSku.trim(),
      plannedQuantity: Number(plannedQuantity),
      sourceLocationCode: sourceLocationCode.trim() || null,
      targetLocationCode: targetLocationCode.trim() || null,
      assignedUsername: assignedUsername.trim() || null,
      orderNumber: orderNumber.trim() || null,
      confirmedQuantity: null,
      skipReserve: false,
    };

    try {
      if (isEdit && id) {
        await taskService.replace(Number(id), payload);
        navigate(backUrl);
      } else {
        const created = await taskService.create(payload);
        navigate(`/tasks/${created.id}`);
      }
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'Ошибка при сохранении задачи'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-3" style={{ maxWidth: '760px' }}>
      <div className="card card-custom p-4">
        <div className="pb-3 mb-4 border-bottom">
          <h1 className="h4 mb-0 fw-bold text-dark">
            {isEdit ? 'Редактирование задачи' : 'Новая задача'}
          </h1>
          {isEdit && productSku && <div className="text-muted small mt-2">Товар: {productSku}</div>}
        </div>

        {errorMessage && (
          <div className="alert alert-danger alert-dismissible fade show mb-4" role="alert">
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

        <form onSubmit={handleSubmit}>
          <div className="row g-3 mb-3">
            <div className="col-12 col-md-8">
              <label className="form-label fw-medium" htmlFor="type">
                Тип задачи <span className="text-danger">*</span>
              </label>
              <select
                id="type"
                className="form-select"
                value={type}
                onChange={(e) => setType(e.target.value as WarehouseTaskType)}
                required
                disabled={loading}
              >
                {ALL_TASK_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {TASK_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label fw-medium" htmlFor="plannedQuantity">
                Количество <span className="text-danger">*</span>
              </label>
              <input
                type="number"
                id="plannedQuantity"
                className="form-control"
                min={1}
                placeholder="1"
                required
                value={plannedQuantity}
                onChange={(e) => setPlannedQuantity(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label fw-medium" htmlFor="productSearch">
              Товар <span className="text-danger">*</span>
            </label>
            <AsyncSearchInput
              id="productSearch"
              value={productSku}
              onChange={setProductSku}
              loadOptions={loadProducts}
              placeholder="Начните вводить SKU или название товара..."
              disabled={loading}
              required
              ariaLabel="Поиск товара"
            />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-12 col-md-6">
              <label className="form-label fw-medium" htmlFor="sourceLocationSearch">
                Откуда (локация)
              </label>
              <AsyncSearchInput
                id="sourceLocationSearch"
                value={sourceLocationCode}
                onChange={setSourceLocationCode}
                loadOptions={loadLocations}
                placeholder="Для приёмки оставьте пустым"
                disabled={loading}
                ariaLabel="Поиск локации отгрузки"
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label fw-medium" htmlFor="targetLocationSearch">
                Куда (локация)
              </label>
              <AsyncSearchInput
                id="targetLocationSearch"
                value={targetLocationCode}
                onChange={setTargetLocationCode}
                loadOptions={loadLocations}
                placeholder="Для отбора оставьте пустым"
                disabled={loading}
                ariaLabel="Поиск локации назначения"
              />
            </div>
          </div>

          <div className="mb-4 pb-4 border-bottom">
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label fw-medium" htmlFor="operatorSearch">
                  Оператор
                </label>
                <AsyncSearchInput
                  id="operatorSearch"
                  value={assignedUsername}
                  onChange={setAssignedUsername}
                  loadOptions={loadUsers}
                  placeholder="Начните вводить логин оператора..."
                  disabled={loading}
                  ariaLabel="Поиск оператора"
                />
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label fw-medium" htmlFor="orderSearch">
                  Заказ
                </label>
                <AsyncSearchInput
                  id="orderSearch"
                  value={orderNumber}
                  onChange={setOrderNumber}
                  loadOptions={loadOrders}
                  placeholder="Начните вводить номер заказа..."
                  disabled={loading}
                  ariaLabel="Поиск заказа"
                />
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-stretch justify-content-end gap-2">
            <Link
              to={backUrl}
              className="btn btn-outline-secondary d-inline-flex align-items-center justify-content-center gap-2"
              style={{ width: '150px' }}
            >
              <i className="bi bi-x-circle"></i>
              <span>Отмена</span>
            </Link>
            <button
              type="submit"
              className="btn btn-outline-success d-inline-flex align-items-center justify-content-center gap-2"
              style={{ width: '150px' }}
              disabled={loading}
            >
              <i className="bi bi-check-circle"></i>
              <span>{isEdit ? 'Сохранить' : 'Создать'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
