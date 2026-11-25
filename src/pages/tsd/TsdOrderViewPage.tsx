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
        <div className="container mt-3" style={{ maxWidth: '600px' }}>
            <div className="card card-custom p-4">
                <h4 className="text-center mb-3">
                    <i className="bi bi-truck me-2"></i> {order.orderNumber}
                </h4>

                <div className="bg-white rounded p-3 shadow-sm border-0 mb-3">
                    <div className="border-bottom pb-2 mb-3">
                        <small
                            className="text-muted d-block"
                            style={{ fontSize: '0.7rem', letterSpacing: '0.05rem' }}
                        >
                            Статус
                        </small>
                        <span className={`badge fs-6 mt-1 ${getOrderStatusBadgeClass(order.status)}`}>
                            {ORDER_STATUS_LABELS[order.status] ?? order.status}
                        </span>
                    </div>

                    <div className="row g-3">
                        <div className="col-6">
                            <label className="text-muted small d-block">Тип</label>
                            <div className="text-dark fw-medium">{ORDER_TYPE_LABELS[order.type]}</div>
                        </div>
                        <div className="col-6">
                            <label className="text-muted small d-block">Приоритет</label>
                            <div className="text-dark fw-medium">{order.priority ?? '—'}</div>
                        </div>
                        <div className="col-12">
                            <label className="text-muted small d-block">Клиент</label>
                            <div className="text-dark fw-medium">{order.customerName || '—'}</div>
                        </div>
                        <div className="col-12">
                            <label className="text-muted small d-block">Регион доставки</label>
                            <div className="text-dark fw-medium">{order.destinationRegion}</div>
                        </div>
                        <div className="col-12">
                            <label className="text-muted small d-block">Плановая отгрузка</label>
                            <div className="text-dark fw-medium">
                                {formatDateTime(order.plannedDeparture)}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-3 border-bottom text-center">
                    <h5 className="mb-0 text-dark fw-bold">Позиции</h5>
                </div>

                <div className="d-flex flex-column gap-2 mt-2">
                    {items.length === 0 ? (
                        <div className="text-center text-muted py-3">Позиций нет</div>
                    ) : (
                        items.map((item) => (
                            <div key={item.id} className="card border-0 shadow-sm">
                                <div className="card-body py-3">
                                    <div className="d-flex justify-content-between align-items-start">
                                        <div>
                                            <strong>{item.productSku}</strong>
                                            <small className="text-muted d-block">{item.productName}</small>
                                        </div>
                                        <div className="text-end">
                                            <div>
                                                {item.collectedQuantity} / {item.quantity}
                                            </div>
                                            <small className="text-muted">собрано</small>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <Link to="/tsd/orders" className="btn btn-outline-secondary w-100 mt-3">
                    <i className="bi bi-arrow-left me-1"></i> Назад
                </Link>
            </div>
        </div>
    );
}
