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
import {getErrorMessage} from "../../utils/errorUtils.ts";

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
            subLabel: loc.type,
        }));
    }, []);

    const loadUsers = useCallback(async (query: string): Promise<SearchOption[]> => {
        const page = await userService.getAll(1, 20, 'username', 'ASC', query);
        return page.content.map((u) => ({
            value: u.username,
            label: u.username,
        }));
    }, []);

    const loadOrders = useCallback(async (query: string): Promise<SearchOption[]> => {
        const page = await orderService.getAll(1, 20, 'createdAt', 'DESC', query);
        return page.content.map((o) => ({
            value: o.orderNumber,
            label: o.orderNumber,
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
                await taskService.update(Number(id), payload);
                navigate(backUrl);
            } else {
                const created = await taskService.create(payload);
                navigate(`/tasks/${created.id}`);
            }
        } catch (err) {
            setErrorMessage(getErrorMessage(err,'Ошибка при сохранении задачи'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: '600px' }}>
            <div className="card card-custom p-4">
                <h1 className="text-center mb-4">
                    <i className={`bi ${isEdit ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`}></i>
                    {isEdit ? 'Редактировать задачу' : 'Создать задачу'}
                </h1>

                {errorMessage && (
                    <div className="alert alert-danger alert-dismissible fade show" role="alert">
                        <i className="bi bi-exclamation-triangle me-1"></i>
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
                    <div className="mb-3">
                        <label className="form-label" htmlFor="type">
                            <i className="bi bi-tag me-1"></i> Тип задачи
                        </label>
                        <select
                            id="type"
                            className="form-select"
                            value={type}
                            onChange={(e) => setType(e.target.value as WarehouseTaskType)}
                            required
                            disabled={loading}
                            aria-label="Тип задачи"
                        >
                            {ALL_TASK_TYPES.map((t) => (
                                <option key={t} value={t}>
                                    {TASK_TYPE_LABELS[t]} ({t})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="mb-3">
                        <label className="form-label" htmlFor="productSearch">
                            <i className="bi bi-box-seam me-1"></i> Товар
                        </label>
                        <AsyncSearchInput
                            id="productSearch"
                            value={productSku}
                            onChange={setProductSku}
                            loadOptions={loadProducts}
                            placeholder="Начните вводить SKU или название..."
                            disabled={loading}
                            required
                            ariaLabel="Поиск товара"
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label" htmlFor="plannedQuantity">
                            <i className="bi bi-123 me-1"></i> Количество
                        </label>
                        <input
                            type="number"
                            id="plannedQuantity"
                            className="form-control"
                            min={1}
                            required
                            value={plannedQuantity}
                            onChange={(e) => setPlannedQuantity(e.target.value)}
                            disabled={loading}
                            aria-label="Плановое количество"
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label" htmlFor="sourceLocationSearch">
                            <i className="bi bi-arrow-right me-1"></i> Откуда (локация)
                            <small className="text-muted ms-1">— для PICKING и MOVEMENT</small>
                        </label>
                        <AsyncSearchInput
                            id="sourceLocationSearch"
                            value={sourceLocationCode}
                            onChange={setSourceLocationCode}
                            loadOptions={loadLocations}
                            placeholder="Для RECEIVING оставьте пустым"
                            disabled={loading}
                            ariaLabel="Поиск локации отгрузки"
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label" htmlFor="targetLocationSearch">
                            <i className="bi bi-arrow-left me-1"></i> Куда (локация)
                            <small className="text-muted ms-1">— для RECEIVING и MOVEMENT</small>
                        </label>
                        <AsyncSearchInput
                            id="targetLocationSearch"
                            value={targetLocationCode}
                            onChange={setTargetLocationCode}
                            loadOptions={loadLocations}
                            placeholder="Для PICKING оставьте пустым"
                            disabled={loading}
                            ariaLabel="Поиск локации назначения"
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label" htmlFor="operatorSearch">
                            <i className="bi bi-person me-1"></i> Оператор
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

                    <div className="mb-3">
                        <label className="form-label" htmlFor="orderSearch">
                            <i className="bi bi-truck me-1"></i> Заказ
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

                    <div className="d-flex gap-2 mb-3">
                        <button
                            type="submit"
                            className="btn btn-primary flex-fill"
                            disabled={loading}
                            aria-label="Сохранить задачу"
                        >
                            <i className="bi bi-check-lg me-1"></i> Сохранить
                        </button>
                        <Link to={backUrl} className="btn btn-outline-secondary flex-fill" aria-label="Отмена">
                            <i className="bi bi-x-lg me-1"></i> Отмена
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
