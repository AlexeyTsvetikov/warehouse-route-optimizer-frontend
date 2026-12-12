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
    <div className="container py-3" style={{ maxWidth: '600px' }}>
      <div className="card card-custom p-3 p-sm-4">
        <div className="d-flex justify-content-between align-items-center gap-2 pb-3 mb-3 border-bottom">
          <h1 className="h5 mb-0 fw-bold text-dark d-flex align-items-center gap-2">
            <i className="bi bi-upc-scan text-success"></i>
            <span>{product.sku}</span>
          </h1>

          <Link
            to="/tsd/products"
            className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1 px-3"
          >
            <i className="bi bi-arrow-left"></i>
            <span>Назад</span>
          </Link>
        </div>

        <div className="bg-white rounded-3 p-3 border mb-4">
          <div className="border-bottom pb-2 mb-3">
            <div className="text-muted small mb-1">Наименование</div>
            <div className="fw-bold text-dark fs-6">{product.name}</div>
          </div>

          <div className="row g-3">
            <div className="col-12">
              <div className="text-muted small mb-1">Категория</div>
              <div className="text-dark fw-medium">{product.categoryName}</div>
            </div>

            <div className="col-12">
              <div className="text-muted small mb-1">Описание</div>
              <div className="text-dark small">{product.description || '—'}</div>
            </div>

            <div className="col-6">
              <div className="text-muted small mb-1">Вес (кг)</div>
              <div className="text-dark fw-medium">{product.weight ?? '—'}</div>
            </div>

            <div className="col-6">
              <div className="text-muted small mb-1">Габариты</div>
              <div className="text-dark fw-medium">
                {product.width != null
                  ? `${product.width} × ${product.depth} × ${product.height}`
                  : '—'}
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h6 fw-bold text-dark mb-0">
              Остатки на складе <span className="text-muted fw-normal">({stocks.length})</span>
            </h2>
          </div>

          <div className="d-flex flex-column gap-2">
            {stocks.length === 0 ? (
              <div className="text-center text-muted py-4 border rounded-3 bg-light-subtle">
                <i className="bi bi-inbox fs-3 d-block mb-1"></i>
                <span className="small">Нет остатков на складе</span>
              </div>
            ) : (
              stocks.map((stock) => (
                <div key={stock.id} className="rounded-3 border p-3 bg-white">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <div className="fw-bold text-dark">{stock.locationCode}</div>
                      <small className="text-muted d-block mt-1">
                        {stock.inboundDate ? formatDateTime(stock.inboundDate) : '—'}
                      </small>
                    </div>
                    <div className="text-end">
                      <div className="fw-bold text-dark">{stock.quantity} шт.</div>
                      <small className="text-muted d-block mt-1">
                        Резерв:{' '}
                        <span
                          className={
                            stock.reservedQuantity > 0
                              ? 'text-warning-emphasis fw-semibold'
                              : 'text-muted'
                          }
                        >
                          {stock.reservedQuantity}
                        </span>{' '}
                        •{' '}
                        <span
                          className={
                            stock.availableQuantity > 0
                              ? 'text-success fw-semibold'
                              : 'text-danger fw-semibold'
                          }
                        >
                          Доступно: {stock.availableQuantity}
                        </span>
                      </small>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
