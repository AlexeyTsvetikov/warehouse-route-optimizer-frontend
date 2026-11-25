import { useEffect, useState, useCallback } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import { canManageCatalog } from '../../utils/permissions';
import {
    ORDER_STATUS_LABELS,
    ORDER_TYPE_LABELS,
    type OrderItemResponse,
    type OrderResponse,
} from '../../types/order';
import type { AuthUserResponse } from '../../types/auth';
import { formatDateTime, getOrderStatusBadgeClass } from './OrdersListPage';
import {getErrorMessage} from "../../utils/errorUtils.ts";

interface OrderViewPageProps {
    user: AuthUserResponse;
}

export function OrderViewPage({ user }: OrderViewPageProps) {
    const { orderNumber } = useParams<{ orderNumber: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();

    const [activeTab, setActiveTab] = useState<'main' | 'items'>(
        location.hash === '#items' ? 'items' : 'main'
    );

    const [order, setOrder] = useState<OrderResponse | null>(null);
    const [items, setItems] = useState<OrderItemResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const canManage = canManageCatalog(user);

    const listQueryString = searchParams.toString() ? `?${searchParams.toString()}` : '';
    const backToListUrl = `/orders${listQueryString}`;

    useEffect(() => {
        if (location.hash === '#items') {
            setActiveTab('items');
        }
    }, [location.hash]);

    const loadData = useCallback(async () => {
        if (!orderNumber) return;
        setLoading(true);
        setErrorMessage(null);
        try {
            const [orderData, itemsPage] = await Promise.all([
                orderService.getByNumber(orderNumber),
                orderService.getItems(orderNumber, 1, 100),
            ]);
            setOrder(orderData);
            setItems(itemsPage.content);
        } catch {
            setErrorMessage('Не удалось загрузить данные заказа');
        } finally {
            setLoading(false);
        }
    }, [orderNumber]);

    useEffect(() => {
        void loadData();
    }, [loadData]);

    const handleStart = async () => {
        if (!orderNumber) return;
        setActionLoading(true);
        setErrorMessage(null);
        try {
            const updated = await orderService.startProcessing(orderNumber);
            setOrder(updated);
        } catch (err) {
            setErrorMessage(getErrorMessage(err, 'Ошибка при запуске заказа'));
        } finally {
            setActionLoading(false);
        }
    };

    const handleComplete = async () => {
        if (!order || !orderNumber) return;
        if (!window.confirm('Завершить заказ?')) return;

        setActionLoading(true);
        setErrorMessage(null);
        try {
            const updated =
                order.type === 'INBOUND'
                    ? await orderService.completeInbound(orderNumber)
                    : await orderService.complete(orderNumber);
            setOrder(updated);
        } catch (err) {
            setErrorMessage(getErrorMessage(err, 'Ошибка при завершении заказа'));
        } finally {
            setActionLoading(false);
        }
    };

    const handleCancel = async () => {
        if (!orderNumber) return;
        if (!window.confirm('Отменить заказ? Все резервы будут сняты.')) return;

        setActionLoading(true);
        setErrorMessage(null);
        try {
            await orderService.cancel(orderNumber);
            navigate(backToListUrl);
        } catch (err) {
            setErrorMessage(getErrorMessage(err, 'Ошибка при отмене заказа'));
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="container">
                <div className="card card-custom p-4 text-center text-muted">Загрузка...</div>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="container">
                <div className="card card-custom p-4">
                    <div className="alert alert-danger">{errorMessage || 'Заказ не найден'}</div>
                    <Link to={backToListUrl} className="btn btn-outline-secondary">
                        <i className="bi bi-arrow-left me-1"></i> Назад к списку
                    </Link>
                </div>
            </div>
        );
    }

    const isEditableOrder = canManage && order.status === 'NEW';
    return (
        <div className="container">
            <div className="card card-custom p-4">
                <h1 className="text-center mb-4">
                    <i className="bi bi-truck me-2"></i> Заказ {order.orderNumber}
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
                            className={`nav-link w-100 ${activeTab === 'items' ? 'active' : ''}`}
                            style={{
                                backgroundColor: activeTab === 'items' ? '#6c757d' : '#f8f9fa',
                                borderColor: activeTab === 'items' ? '#6c757d' : '#dee2e6',
                                color: activeTab === 'items' ? '#fff' : '#495057',
                                fontWeight: 500,
                            }}
                            onClick={() => setActiveTab('items')}
                        >
                            Позиции ({items.length})
                        </button>
                    </li>
                </ul>

                {activeTab === 'main' ? (
                    <div>
                        <table className="table table-bordered" style={{ tableLayout: 'fixed' }}>
                            <tbody>
                            <tr>
                                <th style={{ width: '50%' }}>Тип</th>
                                <td style={{ width: '50%' }}>{ORDER_TYPE_LABELS[order.type]}</td>
                            </tr>
                            <tr>
                                <th>Клиент</th>
                                <td>{order.customerName || '—'}</td>
                            </tr>
                            <tr>
                                <th>Регион доставки</th>
                                <td>{order.destinationRegion}</td>
                            </tr>
                            <tr>
                                <th>Приоритет</th>
                                <td>{order.priority ?? '—'}</td>
                            </tr>
                            <tr>
                                <th>Плановая отгрузка</th>
                                <td>{formatDateTime(order.plannedDeparture)}</td>
                            </tr>
                            <tr>
                                <th>Статус</th>
                                <td>
                                        <span className={getOrderStatusBadgeClass(order.status)}>
                                            {ORDER_STATUS_LABELS[order.status] ?? order.status}
                                        </span>
                                </td>
                            </tr>
                            </tbody>
                        </table>

                        {canManage && (
                            <div className="d-flex flex-wrap gap-2 mt-4">
                                {order.status === 'NEW' && (
                                    <>
                                        <button
                                            type="button"
                                            className="btn btn-secondary flex-fill"
                                            onClick={handleStart}
                                            disabled={actionLoading}
                                        >
                                            <i className="bi bi-play-fill me-1"></i> Старт
                                        </button>
                                        <Link
                                            to={`/orders/edit/${order.orderNumber}${listQueryString}`}
                                            className="btn btn-secondary flex-fill"
                                        >
                                            <i className="bi bi-pencil-square me-1"></i> Редактировать
                                        </Link>
                                    </>
                                )}

                                {order.status === 'PROCESSING' && order.type === 'INBOUND' && (
                                    <button
                                        type="button"
                                        className="btn btn-secondary flex-fill"
                                        onClick={handleComplete}
                                        disabled={actionLoading}
                                    >
                                        <i className="bi bi-check-lg me-1"></i> Завершить заказ
                                    </button>
                                )}

                                {order.status !== 'CANCELLED' && order.status !== 'COMPLETED' && (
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
                        )}

                        <div className="d-flex mt-3">
                            <Link to={backToListUrl} className="btn btn-outline-secondary w-100">
                                <i className="bi bi-arrow-left me-1"></i> Назад к списку
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div>
                        {isEditableOrder && (
                            <div className="row g-2 mb-3">
                                <div className="col-12 col-md-auto ms-auto">
                                    <Link
                                        to={`/orders/${order.orderNumber}/items/create${listQueryString}`}
                                        className="btn btn-success w-100"
                                    >
                                        <i className="bi bi-plus-lg me-1"></i> Добавить товар
                                    </Link>
                                </div>
                            </div>
                        )}

                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                <tr style={{ backgroundColor: '#e8f5e9' }}>
                                    <th>
                                        <i className="bi bi-upc-scan me-1"></i> SKU
                                    </th>
                                    <th>
                                        <i className="bi bi-tag me-1"></i> Название
                                    </th>
                                    <th>
                                        <i className="bi bi-123 me-1"></i> Количество
                                    </th>
                                    <th>
                                        <i className="bi bi-check-circle me-1"></i> Собрано
                                    </th>
                                </tr>
                                </thead>
                                <tbody>
                                {items.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="text-center text-muted py-4">
                                            В заказе пока нет позиций
                                        </td>
                                    </tr>
                                ) : (
                                    items.map((item) => (
                                        <tr
                                            key={item.id}
                                            onClick={() =>
                                                isEditableOrder &&
                                                navigate(
                                                    `/orders/${order.orderNumber}/items/edit/${item.id}${listQueryString}`
                                                )
                                            }
                                            style={{ cursor: isEditableOrder ? 'pointer' : 'default' }}
                                        >
                                            <td className="fw-bold">{item.productSku}</td>
                                            <td>{item.productName}</td>
                                            <td>{item.quantity}</td>
                                            <td>{item.collectedQuantity}</td>
                                        </tr>
                                    ))
                                )}
                                </tbody>
                            </table>
                        </div>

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