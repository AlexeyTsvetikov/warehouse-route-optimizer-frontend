import { useEffect, useState, useCallback, type SyntheticEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import { productService } from '../../services/productService';
import { canManageCatalog } from '../../utils/permissions';
import {
  ORDER_STATUS_LABELS,
  ORDER_TYPE_LABELS,
  type OrderItemResponse,
  type OrderResponse,
} from '../../types/order';
import type { ProductResponse } from '../../types/product';
import type { AuthUserResponse } from '../../types/auth';
import { formatDateTime, getOrderStatusBadgeClass } from './OrdersListPage';
import { getErrorMessage } from '../../utils/errorUtils.ts';

interface OrderViewPageProps {
  user: AuthUserResponse;
}

export function OrderViewPage({ user }: OrderViewPageProps) {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [items, setItems] = useState<OrderItemResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [productSearch, setProductSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<ProductResponse | null>(null);
  const [suggestions, setSuggestions] = useState<ProductResponse[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [newQuantity, setNewQuantity] = useState('');
  const [addingItem, setAddingItem] = useState(false);

  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [editProductSearch, setEditProductSearch] = useState('');
  const [editSelectedProduct, setEditSelectedProduct] = useState<ProductResponse | null>(null);
  const [editSelectedSku, setEditSelectedSku] = useState('');
  const [editSuggestions, setEditSuggestions] = useState<ProductResponse[]>([]);
  const [showEditDropdown, setShowEditDropdown] = useState(false);
  const [editQuantity, setEditQuantity] = useState('1');
  const [savingEditItem, setSavingEditItem] = useState(false);

  const canManage = canManageCatalog(user);

  const listQueryString = searchParams.toString() ? `?${searchParams.toString()}` : '';
  const backToListUrl = `/orders${listQueryString}`;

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

  useEffect(() => {
    const trimmed = productSearch.trim();
    if (
      !trimmed ||
      (selectedProduct && trimmed === `${selectedProduct.sku} — ${selectedProduct.name}`)
    ) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(() => {
      productService
        .getAll(1, 15, 'sku', 'ASC', trimmed)
        .then((page) => {
          setSuggestions(page.content);
          setShowDropdown(true);
        })
        .catch(() => setSuggestions([]));
    }, 250);

    return () => clearTimeout(timer);
  }, [productSearch, selectedProduct]);

  useEffect(() => {
    if (!editingItemId) return;
    const trimmed = editProductSearch.trim();
    if (
      !trimmed ||
      (editSelectedProduct &&
        trimmed === `${editSelectedProduct.sku} — ${editSelectedProduct.name}`) ||
      trimmed.startsWith(`${editSelectedSku} — `)
    ) {
      setEditSuggestions([]);
      return;
    }

    const timer = setTimeout(() => {
      productService
        .getAll(1, 15, 'sku', 'ASC', trimmed)
        .then((page) => {
          setEditSuggestions(page.content);
          setShowEditDropdown(true);
        })
        .catch(() => setEditSuggestions([]));
    }, 250);

    return () => clearTimeout(timer);
  }, [editingItemId, editProductSearch, editSelectedProduct, editSelectedSku]);
  const handleSelectProduct = (item: ProductResponse) => {
    setSelectedProduct(item);
    setProductSearch(`${item.sku} — ${item.name}`);
    setShowDropdown(false);
  };

  const handleQuickAddItem = async (e?: SyntheticEvent) => {
    if (e) e.preventDefault();
    if (!orderNumber) return;

    const skuToAdd = selectedProduct ? selectedProduct.sku : productSearch.trim();
    if (!skuToAdd) {
      setErrorMessage('Выберите товар из списка или введите точный SKU');
      return;
    }

    const qty = Number(newQuantity);
    if (!qty || qty < 1) {
      setErrorMessage('Укажите корректное количество (минимум 1)');
      return;
    }

    setAddingItem(true);
    setErrorMessage(null);
    try {
      await orderService.addItem(orderNumber, {
        productSku: skuToAdd,
        quantity: qty,
      });
      const itemsPage = await orderService.getItems(orderNumber, 1, 100);
      setItems(itemsPage.content);
      setProductSearch('');
      setSelectedProduct(null);
      setSuggestions([]);
      setNewQuantity('');
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'Не удалось добавить позицию в заказ'));
    } finally {
      setAddingItem(false);
    }
  };

  const startEditingItem = (item: OrderItemResponse, isEditable: boolean) => {
    if (!isEditable) return;
    setEditingItemId(item.id);
    setEditSelectedSku(item.productSku);
    setEditSelectedProduct(null);
    setEditProductSearch(`${item.productSku} — ${item.productName}`);
    setEditQuantity(String(item.quantity));
    setEditSuggestions([]);
    setShowEditDropdown(false);
  };

  const cancelEditingItem = () => {
    setEditingItemId(null);
    setEditProductSearch('');
    setEditSelectedProduct(null);
    setEditSelectedSku('');
    setEditSuggestions([]);
  };

  const handleSaveEditItem = async (itemId: number) => {
    if (!orderNumber) return;
    const skuToSave = editSelectedProduct
      ? editSelectedProduct.sku
      : editSelectedSku || editProductSearch.trim();

    if (!skuToSave) {
      setErrorMessage('Выберите товар из списка или введите точный SKU');
      return;
    }

    const qty = Number(editQuantity);
    if (!qty || qty < 1) {
      setErrorMessage('Укажите корректное количество (минимум 1)');
      return;
    }

    setSavingEditItem(true);
    setErrorMessage(null);
    try {
      await orderService.replaceItem(orderNumber, itemId, {
        productSku: skuToSave,
        quantity: qty,
      });
      const itemsPage = await orderService.getItems(orderNumber, 1, 100);
      setItems(itemsPage.content);
      cancelEditingItem();
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'Не удалось обновить позицию'));
    } finally {
      setSavingEditItem(false);
    }
  };

  const handleDeleteInlineItem = async (itemId: number) => {
    if (!orderNumber) return;
    if (!window.confirm('Удалить эту позицию из заказа?')) return;

    setSavingEditItem(true);
    setErrorMessage(null);
    try {
      await orderService.deleteItem(orderNumber, itemId);
      const itemsPage = await orderService.getItems(orderNumber, 1, 100);
      setItems(itemsPage.content);
      if (editingItemId === itemId) {
        cancelEditingItem();
      }
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'Не удалось удалить позицию'));
    } finally {
      setSavingEditItem(false);
    }
  };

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
      <div className="container py-3">
        <div className="card card-custom p-4 text-center text-muted">Загрузка...</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container py-3">
        <div className="card card-custom p-4">
          <div className="alert alert-danger mb-3">{errorMessage || 'Заказ не найден'}</div>
          <div>
            <Link to={backToListUrl} className="btn btn-outline-secondary">
              <i className="bi bi-arrow-left me-1"></i> Назад к списку
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isEditableOrder = canManage && order.status === 'NEW';
  const totalOrdered = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalCollected = items.reduce((sum, i) => sum + i.collectedQuantity, 0);

  return (
    <div className="container py-3">
      <div className="card card-custom p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-4 mb-4 border-bottom">
          <div>
            <div className="d-flex flex-wrap align-items-center gap-3 mb-1">
              <h1 className="h4 mb-0 fw-bold text-dark">{order.orderNumber}</h1>
              <span
                className={`badge rounded-2 fw-medium px-2 py-1 d-inline-flex justify-content-center ${getOrderStatusBadgeClass(order.status)}`}
                style={{ minWidth: '104px', fontSize: '0.82rem' }}
              >
                {ORDER_STATUS_LABELS[order.status] ?? order.status}
              </span>
            </div>
            <div className="text-secondary small">
              {ORDER_TYPE_LABELS[order.type] ?? order.type}
              {order.customerName ? ` • ${order.customerName}` : ''}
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

            {canManage && order.status === 'NEW' && (
              <>
                <Link
                  to={`/orders/edit/${order.orderNumber}${listQueryString}`}
                  className="btn btn-outline-secondary d-inline-flex align-items-center justify-content-center gap-2"
                  style={{ width: '140px' }}
                >
                  <i className="bi bi-pencil"></i>
                  <span>Изменить</span>
                </Link>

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
              </>
            )}

            {canManage && order.status === 'PROCESSING' && order.type === 'INBOUND' && (
              <button
                type="button"
                className="btn btn-outline-success d-inline-flex align-items-center justify-content-center gap-2"
                style={{ width: '140px' }}
                onClick={handleComplete}
                disabled={actionLoading}
              >
                <i className="bi bi-check-circle"></i>
                <span>Завершить</span>
              </button>
            )}

            {canManage && order.status !== 'CANCELLED' && order.status !== 'COMPLETED' && (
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

        <div className="mb-4 pb-4 border-bottom">
          <h2 className="h6 fw-bold text-dark mb-3">Основная информация</h2>

          <div className="row g-3">
            <div className="col-6 col-md-3">
              <div className="text-muted small mb-1">Тип заказа</div>
              <div className="fw-medium text-dark">
                {ORDER_TYPE_LABELS[order.type] ?? order.type}
              </div>
            </div>

            <div className="col-6 col-md-3">
              <div className="text-muted small mb-1">Клиент</div>
              <div className="fw-medium text-dark">{order.customerName || '—'}</div>
            </div>

            <div className="col-6 col-md-2">
              <div className="text-muted small mb-1">Регион доставки</div>
              <div className="fw-medium text-dark">{order.destinationRegion || '—'}</div>
            </div>

            <div className="col-6 col-md-2">
              <div className="text-muted small mb-1">Приоритет</div>
              <div className="fw-medium text-dark">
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

            <div className="col-12 col-md-2">
              <div className="text-muted small mb-1">Плановая отгрузка</div>
              <div className="fw-medium text-dark">
                {order.plannedDeparture ? formatDateTime(order.plannedDeparture) : '—'}
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
            <h2 className="h6 fw-bold text-dark mb-0">
              Позиции заказа <span className="text-muted fw-normal">({items.length})</span>
            </h2>

            {items.length > 0 && (
              <div className="small text-secondary">
                Собрано:{' '}
                <strong className={totalCollected >= totalOrdered ? 'text-success' : 'text-dark'}>
                  {totalCollected}
                </strong>{' '}
                из <strong className="text-dark">{totalOrdered}</strong> шт.
              </div>
            )}
          </div>

          <div
            className="table-responsive border rounded-3"
            style={{
              maxHeight: '420px',
              overflowY: 'auto',
              paddingBottom: showDropdown || showEditDropdown ? '180px' : undefined,
            }}
          >
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light sticky-top">
                <tr>
                  <th className="ps-3" style={{ width: '18%' }}>
                    SKU
                  </th>
                  <th style={{ width: '40%' }}>Наименование</th>
                  <th className="text-end" style={{ width: '16%' }}>
                    Количество
                  </th>
                  <th className="text-end pe-3" style={{ width: '14%' }}>
                    Собрано
                  </th>
                  {isEditableOrder && <th style={{ width: '12%' }}></th>}
                </tr>
              </thead>
              <tbody>
                {items.length === 0 && !isEditableOrder ? (
                  <tr>
                    <td colSpan={4} className="text-center text-muted py-4">
                      В заказе пока нет позиций
                    </td>
                  </tr>
                ) : (
                  <>
                    {items.map((item) => {
                      const isDone = item.collectedQuantity >= item.quantity;
                      const isRowEditing = isEditableOrder && editingItemId === item.id;

                      if (isRowEditing) {
                        return (
                          <tr key={item.id}>
                            <td colSpan={2} className="ps-3 py-2 position-relative">
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="Введите SKU или название товара..."
                                value={editProductSearch}

                                onChange={(e) => {
                                  setEditProductSearch(e.target.value);
                                  setEditSelectedProduct(null);
                                  setEditSelectedSku('');
                                }}
                                onFocus={() =>
                                  editSuggestions.length > 0 && setShowEditDropdown(true)
                                }
                                onBlur={() => setTimeout(() => setShowEditDropdown(false), 180)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    if (showEditDropdown && editSuggestions.length > 0) {
                                      const first = editSuggestions[0];
                                      setEditSelectedProduct(first);
                                      setEditSelectedSku(first.sku);
                                      setEditProductSearch(`${first.sku} — ${first.name}`);
                                      setShowEditDropdown(false);
                                    } else {
                                      void handleSaveEditItem(item.id);
                                    }
                                  } else if (e.key === 'Escape') {
                                    cancelEditingItem();
                                  }
                                }}

                                disabled={savingEditItem}
                                autoFocus
                              />

                              {showEditDropdown && editSuggestions.length > 0 && (
                                <ul
                                  className="list-group position-absolute shadow-sm mt-1"
                                  style={{
                                    zIndex: 1050,
                                    left: '12px',
                                    right: '12px',
                                    maxHeight: '220px',
                                    overflowY: 'auto',
                                  }}
                                >
                                  {editSuggestions.map((prod) => (
                                    <li
                                      key={prod.id}
                                      className="list-group-item list-group-item-action py-2 small"
                                      style={{ cursor: 'pointer' }}
                                      onMouseDown={() => {
                                        setEditSelectedProduct(prod);
                                        setEditSelectedSku(prod.sku);
                                        setEditProductSearch(`${prod.sku} — ${prod.name}`);
                                        setShowEditDropdown(false);
                                      }}
                                    >
                                      <strong className="text-dark">{prod.sku}</strong> —{' '}
                                      {prod.name}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </td>

                            <td className="py-2">
                              <input
                                type="number"
                                min={1}
                                className="form-control form-control-sm text-end"
                                value={editQuantity}
                                onChange={(e) => setEditQuantity(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    void handleSaveEditItem(item.id);
                                  } else if (e.key === 'Escape') {
                                    cancelEditingItem();
                                  }
                                }}
                                disabled={savingEditItem}
                                aria-label="Количество"
                              />
                            </td>

                            <td colSpan={2} className="text-end pe-3 py-2">
                              <div className="d-inline-flex align-items-center gap-2">
                                <button
                                  type="button"
                                  className="btn btn-sm p-1 border-0 text-success"
                                  onClick={() => void handleSaveEditItem(item.id)}
                                  disabled={savingEditItem}
                                  title="Сохранить"
                                >
                                  <i className="bi bi-check-lg"></i>
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm p-1 border-0 text-secondary"
                                  onClick={cancelEditingItem}
                                  disabled={savingEditItem}
                                  title="Отмена"
                                >
                                  <i className="bi bi-x-lg"></i>
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm p-1 border-0 text-danger"
                                  onClick={() => void handleDeleteInlineItem(item.id)}
                                  disabled={savingEditItem}
                                  title="Удалить позицию"
                                >
                                  <i className="bi bi-trash"></i>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      }
                      return (
                        <tr
                          key={item.id}
                          onClick={() => startEditingItem(item, isEditableOrder)}
                          style={{ cursor: isEditableOrder ? 'pointer' : 'default' }}
                        >
                          <td className="ps-3 fw-bold text-dark">{item.productSku}</td>
                          <td className="text-dark">{item.productName}</td>
                          <td className="text-end">{item.quantity}</td>
                          <td
                            className={`text-end pe-3 fw-semibold ${
                              isDone
                                ? 'text-success'
                                : item.collectedQuantity > 0
                                  ? 'text-warning-emphasis'
                                  : 'text-secondary'
                            }`}
                          >
                            {item.collectedQuantity}
                          </td>
                          {isEditableOrder && (
                            <td className="text-end pe-3 text-muted">
                              <i className="bi bi-pencil small"></i>
                            </td>
                          )}
                        </tr>
                      );
                    })}

                    {isEditableOrder && (
                      <tr>
                        <td colSpan={2} className="ps-3 py-2 position-relative">
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="Начните вводить артикул или название товара..."
                            value={productSearch}
                            onChange={(e) => {
                              setProductSearch(e.target.value);
                              setSelectedProduct(null);
                            }}
                            onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
                            onBlur={() => setTimeout(() => setShowDropdown(false), 180)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (showDropdown && suggestions.length > 0) {
                                  handleSelectProduct(suggestions[0]);
                                } else {
                                  void handleQuickAddItem();
                                }
                              } else if (e.key === 'Escape') {
                                setShowDropdown(false);
                              }
                            }}
                            disabled={addingItem}
                          />

                          {showDropdown && suggestions.length > 0 && (
                            <ul
                              className="list-group position-absolute shadow-sm mt-1"
                              style={{
                                zIndex: 1050,
                                left: '12px',
                                right: '12px',
                                maxHeight: '220px',
                                overflowY: 'auto',
                              }}
                            >
                              {suggestions.map((item) => (
                                <li
                                  key={item.id}
                                  className="list-group-item list-group-item-action py-2 small"
                                  style={{ cursor: 'pointer' }}
                                  onMouseDown={() => handleSelectProduct(item)}
                                >
                                  <strong className="text-dark">{item.sku}</strong> — {item.name}
                                </li>
                              ))}
                            </ul>
                          )}
                        </td>

                        <td className="py-2">
                          <input
                            type="number"
                            min={1}
                            placeholder="0"
                            className="form-control form-control-sm text-end"
                            style={{ transform: 'translateX(18px)' }}
                            value={newQuantity}
                            onChange={(e) => setNewQuantity(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                void handleQuickAddItem();
                              }
                            }}
                            disabled={addingItem}
                            aria-label="Количество"
                          />
                        </td>

                        <td colSpan={2} className="text-end pe-3 py-2">
                          <div className="d-inline-flex align-items-center gap-2">
                            <button
                              type="button"
                              className="btn btn-sm p-1 border-0 text-success"
                              onClick={() => void handleQuickAddItem()}
                              disabled={addingItem || !productSearch.trim()}
                              title="Добавить позицию"
                            >
                              <i className="bi bi-check-lg"></i>
                            </button>

                            {(productSearch.trim() !== '' || newQuantity !== '') && (
                              <button
                                type="button"
                                className="btn btn-sm p-1 border-0 text-secondary"
                                onClick={() => {
                                  setProductSearch('');
                                  setSelectedProduct(null);
                                  setSuggestions([]);
                                  setNewQuantity('');
                                }}
                                disabled={addingItem}
                                title="Очистить строку"
                              >
                                <i className="bi bi-x-lg"></i>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
