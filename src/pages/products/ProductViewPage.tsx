import { useEffect, useState, useCallback } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { productService } from '../../services/productService';
import { stockService } from '../../services/stockService';
import { canManageCatalog } from '../../utils/permissions';
import { formatDateTime } from '../orders/OrdersListPage';
import type { ProductResponse, StockResponse } from '../../types/product';
import type { AuthUserResponse } from '../../types/auth';

interface ProductViewPageProps {
    user: AuthUserResponse;
}

export function ProductViewPage({ user }: ProductViewPageProps) {
    const { id } = useParams<{ id: string }>();
    const [searchParams] = useSearchParams();

    const [activeTab, setActiveTab] = useState<'main' | 'stocks'>('main');
    const [product, setProduct] = useState<ProductResponse | null>(null);
    const [stocks, setStocks] = useState<StockResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const canManage = canManageCatalog(user);

    const listQueryString = searchParams.toString() ? `?${searchParams.toString()}` : '';
    const backToListUrl = `/products${listQueryString}`;

    const loadData = useCallback(async () => {
        if (!id) return;
        const productId = Number(id);
        setLoading(true);
        setErrorMessage(null);
        try {
            const [productData, stocksData] = await Promise.all([
                productService.getById(productId),
                stockService.getByProduct(productId),
            ]);
            setProduct(productData);
            setStocks(stocksData);
        } catch {
            setErrorMessage('Не удалось загрузить данные товара');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        void loadData();
    }, [loadData]);

    const formatDimensions = (p: ProductResponse) => {
        if (p.width != null && p.depth != null && p.height != null) {
            return `${p.width}×${p.depth}×${p.height}`;
        }
        return '—';
    };

    if (loading) {
        return (
            <div className="container">
                <div className="card card-custom p-4 text-center text-muted">Загрузка...</div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="container">
                <div className="card card-custom p-4">
                    <div className="alert alert-danger">{errorMessage || 'Товар не найден'}</div>
                    <Link to={backToListUrl} className="btn btn-outline-secondary">
                        <i className="bi bi-arrow-left me-1"></i> Назад
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <div className="card card-custom p-4">
                <h1 className="text-center mb-4">
                    <i className="bi bi-box2 me-2"></i> {product.sku}
                </h1>

                <ul className="nav nav-tabs mb-4" role="tablist" style={{ display: 'flex', borderBottom: 'none' }}>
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
                            <i className="bi bi-info-circle me-1"></i> Основное
                        </button>
                    </li>
                    <li className="nav-item flex-fill text-center">
                        <button
                            type="button"
                            className={`nav-link w-100 ${activeTab === 'stocks' ? 'active' : ''}`}
                            style={{
                                backgroundColor: activeTab === 'stocks' ? '#6c757d' : '#f8f9fa',
                                borderColor: activeTab === 'stocks' ? '#6c757d' : '#dee2e6',
                                color: activeTab === 'stocks' ? '#fff' : '#495057',
                                fontWeight: 500,
                            }}
                            onClick={() => setActiveTab('stocks')}
                        >
                            <i className="bi bi-grid-3x2 me-1"></i> Остатки ({stocks.length})
                        </button>
                    </li>
                </ul>

                {activeTab === 'main' ? (
                    <div>
                        <table className="table table-bordered" style={{ tableLayout: 'fixed' }}>
                            <tbody>
                            <tr>
                                <th style={{ width: '50%' }}>SKU</th>
                                <td style={{ width: '50%' }}>{product.sku}</td>
                            </tr>
                            <tr>
                                <th>Название</th>
                                <td>{product.name}</td>
                            </tr>
                            <tr>
                                <th>Категория</th>
                                <td>{product.categoryName}</td>
                            </tr>
                            <tr>
                                <th>Описание</th>
                                <td>{product.description || '—'}</td>
                            </tr>
                            <tr>
                                <th>Вес (кг)</th>
                                <td>{product.weight ?? '—'}</td>
                            </tr>
                            <tr>
                                <th>Габариты (Ш×Г×В)</th>
                                <td>{formatDimensions(product)}</td>
                            </tr>
                            </tbody>
                        </table>

                        <div className="d-flex gap-2 mt-3">
                            <Link to={backToListUrl} className="btn btn-outline-secondary flex-fill">
                                <i className="bi bi-arrow-left me-1"></i> Назад
                            </Link>
                            {canManage && (
                                <Link
                                    to={`/products/edit/${product.id}${listQueryString}`}
                                    className="btn btn-outline-secondary flex-fill"
                                >
                                    <i className="bi bi-pencil-square me-1"></i> Редактировать
                                </Link>
                            )}
                        </div>
                    </div>
                ) : (
                    <div>
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                <tr style={{ backgroundColor: '#e8f5e9' }}>
                                    <th>
                                        <i className="bi bi-geo-alt me-1"></i> Локация
                                    </th>
                                    <th>
                                        <i className="bi bi-123 me-1"></i> Количество
                                    </th>
                                    <th>
                                        <i className="bi bi-lock me-1"></i> Резерв
                                    </th>
                                    <th>
                                        <i className="bi bi-check-circle me-1"></i> Доступно
                                    </th>
                                    <th>
                                        <i className="bi bi-calendar-date me-1"></i> Дата поступления
                                    </th>
                                </tr>
                                </thead>
                                <tbody>
                                {stocks.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="text-center text-muted py-4">
                                            <i className="bi bi-inbox me-1"></i> Нет остатков
                                        </td>
                                    </tr>
                                ) : (
                                    stocks.map((stock) => (
                                        <tr key={stock.id}>
                                            <td className="fw-bold">{stock.locationCode}</td>
                                            <td>{stock.quantity}</td>
                                            <td>{stock.reservedQuantity}</td>
                                            <td>{stock.availableQuantity}</td>
                                            <td>
                                                {stock.inboundDate ? formatDateTime(stock.inboundDate) : '—'}
                                            </td>
                                        </tr>
                                    ))
                                )}
                                </tbody>
                            </table>
                        </div>

                        <div className="d-flex justify-content-start mt-3">
                            <Link to={backToListUrl} className="btn btn-outline-secondary flex-fill">
                                <i className="bi bi-arrow-left me-1"></i> Назад
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}