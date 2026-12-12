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

  const totalQuantity = stocks.reduce((sum, s) => sum + s.quantity, 0);
  const totalReserved = stocks.reduce((sum, s) => sum + s.reservedQuantity, 0);
  const totalAvailable = stocks.reduce((sum, s) => sum + s.availableQuantity, 0);

  if (loading) {
    return (
      <div className="container py-3">
        <div className="card card-custom p-4 placeholder-glow">
          <div className="mb-4">
            <span className="placeholder col-4 rounded py-3"></span>
          </div>
          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <span className="placeholder col-10 rounded py-4"></span>
            </div>
            <div className="col-md-4">
              <span className="placeholder col-10 rounded py-4"></span>
            </div>
            <div className="col-md-4">
              <span className="placeholder col-10 rounded py-4"></span>
            </div>
          </div>
          <span className="placeholder col-12 rounded py-5"></span>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container py-3">
        <div className="card card-custom p-4">
          <div className="alert alert-danger mb-3">{errorMessage || 'Товар не найден'}</div>
          <div>
            <Link to={backToListUrl} className="btn btn-light border text-secondary">
              <i className="bi bi-arrow-left me-1"></i> Назад к списку
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-3">
      <div className="card card-custom p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-4 mb-4 border-bottom">
          <div>
            <h1 className="h4 mb-1 fw-bold text-dark">{product.sku}</h1>
            <div className="text-secondary">
              {product.name} <span className="text-muted mx-1">•</span>{' '}
              <span className="text-muted">{product.categoryName}</span>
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

            {canManage && (
              <Link
                to={`/products/edit/${product.id}${listQueryString}`}
                className="btn btn-outline-secondary d-inline-flex align-items-center justify-content-center gap-2"
                style={{ width: '140px' }}
              >
                <i className="bi bi-pencil"></i>
                <span>Изменить</span>
              </Link>
            )}
          </div>
        </div>

        <div className="mb-4 pb-4 border-bottom">
          <h2 className="h6 fw-bold text-dark mb-3">Характеристики</h2>

          <div className="row g-3">
            <div className="col-12 col-md-6">
              <div className="text-muted small mb-1">Описание</div>
              <div className="text-dark">{product.description || '—'}</div>
            </div>

            <div className="col-6 col-md-3">
              <div className="text-muted small mb-1">Вес</div>
              <div className="fw-medium text-dark">
                {product.weight != null ? `${product.weight} кг` : '—'}
              </div>
            </div>

            <div className="col-6 col-md-3">
              <div className="text-muted small mb-1">Габариты (Ш×Г×В)</div>
              <div className="fw-medium text-dark">
                {formatDimensions(product) !== '—' ? `${formatDimensions(product)} см` : '—'}
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h2 className="h6 fw-bold text-dark mb-0">
              Остатки по ячейкам <span className="text-muted fw-normal">({stocks.length})</span>
            </h2>

            {stocks.length > 0 && (
              <div className="d-flex flex-wrap gap-3 small">
                <span className="text-secondary">
                  Всего: <strong className="text-dark">{totalQuantity}</strong>
                </span>
                <span className="text-secondary">
                  Резерв:{' '}
                  <strong className={totalReserved > 0 ? 'text-warning-emphasis' : 'text-dark'}>
                    {totalReserved}
                  </strong>
                </span>
                <span className="text-success">
                  Доступно: <strong>{totalAvailable}</strong>
                </span>
              </div>
            )}
          </div>

          <div
            className="table-responsive border rounded-3"
            style={{ maxHeight: '420px', overflowY: 'auto' }}
          >
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light sticky-top">
                <tr>
                  <th className="ps-3" style={{ width: '22%' }}>
                    Локация
                  </th>
                  <th className="text-end" style={{ width: '18%' }}>
                    Количество
                  </th>
                  <th className="text-end" style={{ width: '16%' }}>
                    Резерв
                  </th>
                  <th className="text-end" style={{ width: '18%' }}>
                    Доступно
                  </th>
                  <th className="text-end pe-3" style={{ width: '26%' }}>
                    Дата поступления
                  </th>
                </tr>
              </thead>
              <tbody>
                {stocks.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center text-muted py-4">
                      Товар отсутствует на складе
                    </td>
                  </tr>
                ) : (
                  stocks.map((stock) => (
                    <tr key={stock.id}>
                      <td className="ps-3 fw-bold text-dark">{stock.locationCode}</td>
                      <td className="text-end">{stock.quantity}</td>
                      <td
                        className={`text-end ${
                          stock.reservedQuantity > 0
                            ? 'fw-medium text-warning-emphasis'
                            : 'text-secondary'
                        }`}
                      >
                        {stock.reservedQuantity}
                      </td>
                      <td className="text-end fw-semibold text-success">
                        {stock.availableQuantity}
                      </td>
                      <td className="text-end pe-3 text-secondary small">
                        {stock.inboundDate ? formatDateTime(stock.inboundDate) : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
