import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { productService } from '../../services/productService';
import { stockService } from '../../services/stockService';
import { formatDateTime } from '../orders/OrdersListPage';
import type { ProductResponse, StockResponse } from '../../types/product';

export function TsdProductViewPage() {
    const { id } = useParams<{ id: string }>();

    const [product, setProduct] = useState<ProductResponse | null>(null);
    const [stocks, setStocks] = useState<StockResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;
        const productId = Number(id);
        let isCancelled = false;

        const loadTsdProduct = async () => {
            setLoading(true);
            setErrorMessage(null);
            try {
                const [productData, stocksData] = await Promise.all([
                    productService.getById(productId),
                    stockService.getByProduct(productId),
                ]);
                if (!isCancelled) {
                    setProduct(productData);
                    setStocks(stocksData);
                }
            } catch {
                if (!isCancelled) {
                    setErrorMessage('Не удалось загрузить товар');
                }
            } finally {
                if (!isCancelled) {
                    setLoading(false);
                }
            }
        };

        void loadTsdProduct();

        return () => {
            isCancelled = true;
        };
    }, [id]);

    if (loading) {
        return (
            <div className="container mt-3" style={{ maxWidth: '600px' }}>
                <div className="card card-custom p-4 text-center text-muted">Загрузка...</div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="container mt-3" style={{ maxWidth: '600px' }}>
                <div className="card card-custom p-4">
                    <div className="alert alert-danger">{errorMessage || 'Товар не найден'}</div>
                    <Link to="/tsd/products" className="btn btn-outline-secondary w-100">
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
                    <i className="bi bi-upc-scan me-2"></i> {product.sku}
                </h4>

                <div className="bg-white rounded p-3 shadow-sm border-0 mb-3">
                    <div className="border-bottom pb-2 mb-3">
                        <small
                            className="text-muted d-block text-uppercase"
                            style={{ fontSize: '0.7rem', letterSpacing: '0.05rem' }}
                        >
                            Название
                        </small>
                        <strong className="text-dark fs-5">{product.name}</strong>
                    </div>

                    <div className="row g-3">
                        <div className="col-12">
                            <label className="text-muted small d-block">Категория</label>
                            <div className="text-dark fw-medium">{product.categoryName}</div>
                        </div>

                        <div className="col-12">
                            <label className="text-muted small d-block">Описание</label>
                            <div className="text-dark small">{product.description || '—'}</div>
                        </div>

                        <div className="col-6">
                            <label className="text-muted small d-block">Вес (кг)</label>
                            <div className="text-dark fw-medium">{product.weight ?? '—'}</div>
                        </div>

                        <div className="col-6">
                            <label className="text-muted small d-block">Габариты</label>
                            <div className="text-dark fw-medium">
                                {product.width != null
                                    ? `${product.width} × ${product.depth} × ${product.height}`
                                    : '—'}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-3 border-bottom text-center">
                    <h5 className="mb-0 text-dark fw-bold">Остатки</h5>
                </div>

                <div className="d-flex flex-column gap-2 mt-2">
                    {stocks.length === 0 ? (
                        <div className="text-center text-muted py-3">
                            <i className="bi bi-inbox me-1"></i> Нет остатков
                        </div>
                    ) : (
                        stocks.map((stock) => (
                            <div key={stock.id} className="card border-0 shadow-sm">
                                <div className="card-body py-3">
                                    <div className="d-flex justify-content-between align-items-start">
                                        <div>
                                            <strong>{stock.locationCode}</strong>
                                            <small className="text-muted d-block">
                                                {stock.inboundDate ? formatDateTime(stock.inboundDate) : '—'}
                                            </small>
                                        </div>
                                        <div className="text-end">
                                            <div>
                                                <strong>{stock.quantity}</strong> шт.
                                            </div>
                                            <small className="text-muted">
                                                Резерв: {stock.reservedQuantity} | Доступно:{' '}
                                                {stock.availableQuantity}
                                            </small>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <Link to="/tsd/products" className="btn btn-outline-secondary w-100 mt-3">
                    <i className="bi bi-arrow-left me-1"></i> Назад
                </Link>
            </div>
        </div>
    );
}
