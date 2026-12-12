import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import {
  ORDER_STATUS_LABELS,
  ORDER_TYPE_LABELS,
  type OrderItemResponse,
  type OrderResponse,
} from '../../types/order';
import { formatDateTime, getOrderStatusBadgeClass } from '../orders/OrdersListPage';

export function TsdOrderViewPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();

  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [items, setItems] = useState<OrderItemResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!orderNumber) return;
    let isCancelled = false;

    const loadTsdOrder = async () => {
      setLoading(true);
      setErrorMessage(null);
      try {
        const [orderData, itemsPage] = await Promise.all([
          orderService.getByNumber(orderNumber),
          orderService.getItems(orderNumber, 1, 100),
        ]);
        if (!isCancelled) {
          setOrder(orderData);
          setItems(itemsPage.content);
        }
      } catch {
        if (!isCancelled) {
          setErrorMessage('Не удалось загрузить заказ');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    void loadTsdOrder();

    return () => {
      isCancelled = true;
    };
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="container mt-3" style={{ maxWidth: '600px' }}>
        <div className="card card-custom p-4 text-center text-muted">Загрузка...</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mt-3" style={{ maxWidth: '600px' }}>
        <div className="card card-custom p-4">
          <div className="alert alert-danger">{errorMessage || 'Заказ не найден'}</div>
          <Link to="/tsd/orders" className="btn btn-outline-secondary w-100">
            <i className="bi bi-arrow-left me-1"></i> Назад
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-3" style={{ maxWidth: '600px' }}>
      <div className="card card-custom p-3 p-sm-4">
        <div className="d-flex justify-content-between align-items-center gap-2 pb-3 mb-3 border-bottom">
          <div className="d-flex flex-wrap align-items-center gap-2">
            <h1 className="h5 mb-0 fw-bold text-dark d-flex align-items-center gap-2">
              <i className="bi bi-truck text-success"></i>
              <span>{order.orderNumber}</span>
            </h1>
            <span
              className={`badge rounded-2 fw-medium px-2 py-1 d-inline-flex justify-content-center ${getOrderStatusBadgeClass(order.status)}`}
              style={{ minWidth: '96px', fontSize: '0.8rem' }}
            >
              {ORDER_STATUS_LABELS[order.status] ?? order.status}
            </span>
          </div>

          <Link
            to="/tsd/orders"
            className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1 px-3"
          >
            <i className="bi bi-arrow-left"></i>
            <span>Назад</span>
          </Link>
        </div>

        <div className="bg-white rounded-3 p-3 border mb-4">
          <div className="row g-3">
            <div className="col-6">
              <div className="text-muted small mb-1">Тип заказа</div>
              <div className="text-dark fw-medium">
                {ORDER_TYPE_LABELS[order.type] ?? order.type}
              </div>
            </div>

            <div className="col-6">
              <div className="text-muted small mb-1">Приоритет</div>
              <div className="text-dark fw-medium">
                {order.priority != null ? (
                  <span
                    className={
                      order.priority === 1
                        ? 'fw-bold text-danger'
                        : order.priority === 2
                          ? 'fw-semibold text-dark'
                          : 'text-secondary'
                    }
                  >
                    {order.priority}
                  </span>
                ) : (
                  '—'
                )}
              </div>
            </div>

            <div className="col-12">
              <div className="text-muted small mb-1">Клиент</div>
              <div className="text-dark fw-medium">{order.customerName || '—'}</div>
            </div>

            <div className="col-6">
              <div className="text-muted small mb-1">Регион доставки</div>
              <div className="text-dark fw-medium">{order.destinationRegion || '—'}</div>
            </div>

            <div className="col-6">
              <div className="text-muted small mb-1">Плановая отгрузка</div>
              <div className="text-dark fw-medium">
                {order.plannedDeparture ? formatDateTime(order.plannedDeparture) : '—'}
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h6 fw-bold text-dark mb-0">
              Позиции заказа <span className="text-muted fw-normal">({items.length})</span>
            </h2>
          </div>

          <div className="d-flex flex-column gap-2">
            {items.length === 0 ? (
              <div className="text-center text-muted py-4 border rounded-3 bg-light-subtle">
                <i className="bi bi-inbox fs-3 d-block mb-1"></i>
                <span className="small">Позиций нет</span>
              </div>
            ) : (
              items.map((item) => {
                const isDone = item.collectedQuantity >= item.quantity;
                return (
                  <div key={item.id} className="rounded-3 border p-3 bg-white">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div className="min-w-0">
                        <strong className="text-dark d-block">{item.productSku}</strong>
                        <small className="text-muted d-block mt-1">{item.productName}</small>
                      </div>
                      <div className="text-end text-nowrap">
                        <div
                          className={`fw-bold ${
                            isDone
                              ? 'text-success'
                              : item.collectedQuantity > 0
                                ? 'text-warning-emphasis'
                                : 'text-dark'
                          }`}
                        >
                          {item.collectedQuantity} / {item.quantity}
                        </div>
                        <small className="text-muted d-block mt-1">собрано</small>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
