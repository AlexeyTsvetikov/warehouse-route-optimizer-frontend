import { useEffect, useState, type SyntheticEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import { ORDER_TYPE_LABELS, type OrderRequest, type OrderType } from '../../types/order';
import {getErrorMessage} from "../../utils/errorUtils.ts";

const ORDER_TYPES: OrderType[] = ['INBOUND', 'OUTBOUND'];

function toDateTimeLocalValue(isoString: string): string {
    if (!isoString) return '';
    const d = new Date(isoString);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function OrderFormPage() {
    const { orderNumber } = useParams<{ orderNumber: string }>();
    const isEdit = Boolean(orderNumber);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const queryString = searchParams.toString() ? `?${searchParams.toString()}` : '';
    const backUrl = isEdit ? `/orders/${orderNumber}${queryString}` : `/orders${queryString}`;

    const [type, setType] = useState<OrderType>('OUTBOUND');
    const [customerName, setCustomerName] = useState('');
    const [destinationRegion, setDestinationRegion] = useState('');
    const [priority, setPriority] = useState('2');
    const [plannedDeparture, setPlannedDeparture] = useState('');

    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isEdit && orderNumber) {
            setLoading(true);
            orderService
                .getByNumber(orderNumber)
                .then((order) => {
                    setType(order.type);
                    setCustomerName(order.customerName || '');
                    setDestinationRegion(order.destinationRegion);
                    setPriority(order.priority != null ? String(order.priority) : '');
                    setPlannedDeparture(toDateTimeLocalValue(order.plannedDeparture));
                })
                .catch(() => setErrorMessage('Заказ не найден'))
                .finally(() => setLoading(false));
        }
    }, [orderNumber, isEdit]);

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();
        setErrorMessage(null);
        setLoading(true);

        const payload: OrderRequest = {
            type,
            customerName: customerName.trim() || null,
            destinationRegion: destinationRegion.trim(),
            priority: priority.trim() ? Number(priority) : null,
            plannedDeparture: new Date(plannedDeparture).toISOString(),
        };

        try {
            if (isEdit && orderNumber) {
                await orderService.update(orderNumber, payload);
                navigate(backUrl);
            } else {
                const created = await orderService.create(payload);
                navigate(`/orders/${created.orderNumber}#items`);
            }
        } catch (err) {
            setErrorMessage(getErrorMessage(err,'Ошибка при сохранении заказа'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: '700px' }}>
            <div className="card card-custom p-4">
                <h1 className="text-center mb-4">
                    <i className={`bi ${isEdit ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`}></i>
                    {isEdit ? 'Редактировать заказ' : 'Создать заказ'}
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
                            <i className="bi bi-tag me-1"></i> Тип заказа
                        </label>
                        <select
                            id="type"
                            className="form-select"
                            value={type}
                            onChange={(e) => setType(e.target.value as OrderType)}
                            required
                            disabled={loading}
                            aria-label="Тип заказа"
                        >
                            {ORDER_TYPES.map((t) => (
                                <option key={t} value={t}>
                                    {ORDER_TYPE_LABELS[t]} ({t})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="mb-3">
                        <label className="form-label" htmlFor="customerName">
                            <i className="bi bi-person me-1"></i> Клиент (опционально)
                        </label>
                        <input
                            type="text"
                            id="customerName"
                            className="form-control"
                            maxLength={100}
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            disabled={loading}
                            aria-label="Имя клиента"
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label" htmlFor="destinationRegion">
                            <i className="bi bi-geo-alt me-1"></i> Регион доставки
                        </label>
                        <input
                            type="text"
                            id="destinationRegion"
                            className="form-control"
                            maxLength={100}
                            value={destinationRegion}
                            onChange={(e) => setDestinationRegion(e.target.value)}
                            required
                            disabled={loading}
                            aria-label="Регион доставки"
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label" htmlFor="priority">
                            <i className="bi bi-star me-1"></i> Приоритет (1-3)
                        </label>
                        <input
                            type="number"
                            id="priority"
                            className="form-control"
                            min={1}
                            max={3}
                            value={priority}
                            onChange={(e) => setPriority(e.target.value)}
                            disabled={loading}
                            aria-label="Приоритет заказа"
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label" htmlFor="plannedDeparture">
                            <i className="bi bi-calendar me-1"></i> Плановая отгрузка
                        </label>
                        <input
                            type="datetime-local"
                            id="plannedDeparture"
                            className="form-control"
                            value={plannedDeparture}
                            onChange={(e) => setPlannedDeparture(e.target.value)}
                            required
                            disabled={loading}
                            aria-label="Дата и время отгрузки"
                        />
                    </div>

                    <div className="d-flex gap-2 mb-3">
                        <button type="submit" className="btn btn-primary flex-fill" disabled={loading}>
                            <i className="bi bi-check-lg me-1"></i> Сохранить
                        </button>
                        <Link to={backUrl} className="btn btn-outline-secondary flex-fill">
                            <i className="bi bi-x-lg me-1"></i> Отмена
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
