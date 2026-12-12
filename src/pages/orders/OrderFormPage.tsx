import { useEffect, useState, type SyntheticEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import { ORDER_TYPE_LABELS, type OrderRequest, type OrderType } from '../../types/order';
import { getErrorMessage } from '../../utils/errorUtils.ts';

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
        await orderService.replace(orderNumber, payload);
        navigate(backUrl);
      } else {
        const created = await orderService.create(payload);
        navigate(`/orders/${created.orderNumber}#items`);
      }
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'Ошибка при сохранении заказа'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-3" style={{ maxWidth: '760px' }}>
      <div className="card card-custom p-4">
        <div className="pb-3 mb-4 border-bottom">
          <h1 className="h4 mb-0 fw-bold text-dark">
            {isEdit ? 'Редактирование заказа' : 'Новый заказ'}
          </h1>
          {isEdit && orderNumber && (
            <div className="text-muted small mt-2">Номер: {orderNumber}</div>
          )}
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
            <div className="col-12 col-md-7">
              <label className="form-label fw-medium" htmlFor="type">
                Тип заказа <span className="text-danger">*</span>
              </label>
              <select
                id="type"
                className="form-select"
                value={type}
                onChange={(e) => setType(e.target.value as OrderType)}
                required
                disabled={loading}
              >
                {ORDER_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {ORDER_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-5">
              <label className="form-label fw-medium" htmlFor="priority">
                Приоритет (1–3)
              </label>
              <input
                type="number"
                id="priority"
                className="form-control"
                placeholder="2"
                min={1}
                max={3}
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-12 col-md-6">
              <label className="form-label fw-medium" htmlFor="customerName">
                Клиент
              </label>
              <input
                type="text"
                id="customerName"
                className="form-control"
                placeholder="Наименование контрагента"
                maxLength={100}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label fw-medium" htmlFor="destinationRegion">
                Регион доставки <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                id="destinationRegion"
                className="form-control"
                placeholder="Например, Санкт-Петербург"
                maxLength={100}
                value={destinationRegion}
                onChange={(e) => setDestinationRegion(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="mb-4 pb-4 border-bottom">
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label fw-medium" htmlFor="plannedDeparture">
                  Плановая отгрузка <span className="text-danger">*</span>
                </label>
                <input
                  type="datetime-local"
                  id="plannedDeparture"
                  className="form-control"
                  value={plannedDeparture}
                  onChange={(e) => setPlannedDeparture(e.target.value)}
                  required
                  disabled={loading}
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
