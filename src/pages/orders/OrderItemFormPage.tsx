import { useEffect, useState, type SyntheticEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { productService } from '../../services/productService';
import type { ProductResponse } from '../../types/product';
import { orderService } from '../../services/orderService';
import { canManageCatalog } from '../../utils/permissions';
import type { AuthUserResponse } from '../../types/auth';
import {getErrorMessage} from "../../utils/errorUtils.ts";


interface OrderItemFormPageProps {
    user: AuthUserResponse;
}

export function OrderItemFormPage({ user }: OrderItemFormPageProps) {
    const { orderNumber, id } = useParams<{ orderNumber: string; id: string }>();
    const isEdit = Boolean(id);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const queryString = searchParams.toString() ? `?${searchParams.toString()}` : '';
    const backUrl = `/orders/${orderNumber}${queryString}#items`;

    const [productSearch, setProductSearch] = useState('');
    const [productSku, setProductSku] = useState('');
    const [suggestions, setSuggestions] = useState<ProductResponse[]>([]);
    const [showDropdown, setShowDropdown] = useState(false);

    const [quantity, setQuantity] = useState('1');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const canManage = canManageCatalog(user);

    useEffect(() => {
        if (isEdit && orderNumber && id) {
            setLoading(true);
            orderService
                .getItemById(orderNumber, Number(id))
                .then((item) => {
                    setProductSku(item.productSku);
                    setProductSearch(`${item.productSku} - ${item.productName}`);
                    setQuantity(String(item.quantity));
                })
                .catch(() => setErrorMessage('Позиция заказа не найдена'))
                .finally(() => setLoading(false));
        }
    }, [orderNumber, id, isEdit]);

    useEffect(() => {
        const trimmed = productSearch.trim();
        if (!trimmed || trimmed.startsWith(`${productSku} - `)) {
            setSuggestions([]);
            return;
        }

        const timer = setTimeout(() => {
            productService
                .getAll(1, 20, 'sku', 'ASC', trimmed)
                .then((page) => {
                    setSuggestions(page.content);
                    setShowDropdown(true);
                })
                .catch(() => setSuggestions([]));
        }, 300);


        return () => clearTimeout(timer);
    }, [productSearch, productSku]);

    const handleSelectProduct = (item: ProductResponse) => {
        setProductSku(item.sku);
        setProductSearch(`${item.sku} - ${item.name}`);
        setShowDropdown(false);
    };

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();
        if (!orderNumber) return;

        if (!productSku.trim()) {
            setErrorMessage('Выберите товар из выпадающего списка');
            return;
        }

        setErrorMessage(null);
        setLoading(true);

        try {
            const payload = {
                productSku: productSku.trim(),
                quantity: Number(quantity),
            };

            if (isEdit && id) {
                await orderService.updateItem(orderNumber, Number(id), payload);
            } else {
                await orderService.addItem(orderNumber, payload);
            }
            navigate(backUrl);
        } catch (err) {
            setErrorMessage(getErrorMessage(err, 'Ошибка при сохранении позиции'));
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!orderNumber || !id) return;
        if (!window.confirm('Вы уверены, что хотите удалить этот товар из заказа?')) {
            return;
        }

        setLoading(true);
        try {
            await orderService.deleteItem(orderNumber, Number(id));
            navigate(backUrl);
        } catch (err) {
            setErrorMessage(getErrorMessage(err, 'Не удалось удалить позицию'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: '600px' }}>
            <div className="card card-custom p-4">
                <h1 className="text-center mb-4">
                    <i className={`bi ${isEdit ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`}></i>
                    {isEdit ? 'Редактировать товар' : 'Добавить товар'}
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
                    <div className="mb-3 position-relative">
                        <label className="form-label" htmlFor="productSearch">
                            <i className="bi bi-box-seam me-1"></i> Товар
                        </label>
                        <input
                            type="text"
                            id="productSearch"
                            className="form-control"
                            value={productSearch}
                            onChange={(e) => {
                                setProductSearch(e.target.value);
                                setProductSku('');
                            }}
                            onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
                            onBlur={() => setTimeout(() => setShowDropdown(false), 150)}
                            placeholder="Начните вводить SKU или название..."
                            autoComplete="off"
                            required
                            disabled={loading}
                        />

                        {showDropdown && suggestions.length > 0 && (
                            <ul
                                className="list-group position-absolute w-100 shadow-sm"
                                style={{ zIndex: 1000, maxHeight: '220px', overflowY: 'auto' }}
                            >
                                {suggestions.map((item) => (
                                    <li
                                        key={item.id}
                                        className="list-group-item list-group-item-action"
                                        style={{ cursor: 'pointer' }}
                                        onMouseDown={() => handleSelectProduct(item)}
                                    >
                                        <strong>{item.sku}</strong> — {item.name}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className="mb-3">
                        <label className="form-label" htmlFor="quantity">
                            <i className="bi bi-123 me-1"></i> Количество
                        </label>
                        <input
                            type="number"
                            id="quantity"
                            className="form-control"
                            min={1}
                            required
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            disabled={loading}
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

                {canManage && isEdit && (
                    <div className="mt-4">
                        <button
                            type="button"
                            onClick={handleDelete}
                            className="btn btn-danger w-100"
                            disabled={loading}
                        >
                            <i className="bi bi-trash3 me-1"></i> Удалить позицию
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
