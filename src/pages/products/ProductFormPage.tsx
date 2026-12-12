import { useEffect, useState, type SyntheticEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { canManageCatalog } from '../../utils/permissions';
import type { CategoryResponse } from '../../types/category';
import type { ProductRequest } from '../../types/product';
import type { AuthUserResponse } from '../../types/auth';
import { getErrorMessage } from '../../utils/errorUtils.ts';

interface ProductFormPageProps {
  user: AuthUserResponse;
}

export function ProductFormPage({ user }: ProductFormPageProps) {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const queryString = searchParams.toString() ? `?${searchParams.toString()}` : '';
  const backUrl = isEdit ? `/products/${id}${queryString}` : `/products${queryString}`;

  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [description, setDescription] = useState('');
  const [weight, setWeight] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [depth, setDepth] = useState('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const canManage = canManageCatalog(user);

  useEffect(() => {
    categoryService
      .getAll(1, 100, 'name', 'ASC')
      .then((data) => {
        setCategories(data.content);
        if (!isEdit && data.content.length > 0) {
          setCategoryName((prev) => prev || data.content[0].name);
        }
      })
      .catch(() => setCategories([]));
  }, [isEdit]);

  useEffect(() => {
    if (isEdit && id) {
      setLoading(true);
      productService
        .getById(Number(id))
        .then((p) => {
          setSku(p.sku);
          setName(p.name);
          setCategoryName(p.categoryName);
          setDescription(p.description || '');
          setWeight(p.weight != null ? String(p.weight) : '');
          setWidth(p.width != null ? String(p.width) : '');
          setHeight(p.height != null ? String(p.height) : '');
          setDepth(p.depth != null ? String(p.depth) : '');
        })
        .catch(() => setErrorMessage('Товар не найден'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const toNullableNumber = (val: string): number | null => {
    if (val.trim() === '') return null;
    const parsed = Number(val);
    return Number.isNaN(parsed) ? null : parsed;
  };

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    const payload: ProductRequest = {
      sku: sku.trim(),
      name: name.trim(),
      categoryName: categoryName.trim(),
      description: description.trim() || null,
      weight: toNullableNumber(weight),
      width: toNullableNumber(width),
      height: toNullableNumber(height),
      depth: toNullableNumber(depth),
    };

    try {
      if (isEdit && id) {
        await productService.replace(Number(id), payload);
        navigate(backUrl);
      } else {
        const created = await productService.create(payload);
        navigate(`/products/${created.id}${queryString}`);
      }
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'Ошибка при сохранении товара'));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    if (
      !window.confirm('Вы уверены, что хотите удалить товар? Это действие нельзя будет отменить.')
    ) {
      return;
    }

    setLoading(true);
    try {
      await productService.delete(Number(id));
      navigate(`/products${queryString}`);
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'Не удалось удалить товар'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-3" style={{ maxWidth: '760px' }}>
      <div className="card card-custom p-4">
        <div className="pb-3 mb-4 border-bottom">
          <h1 className="h4 mb-0 fw-bold text-dark">
            {isEdit ? 'Редактирование товара' : 'Новый товар'}
          </h1>
          {isEdit && sku && <div className="text-muted small mt-2">Артикул: {sku}</div>}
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
            <div className="col-12 col-md-5">
              <label className="form-label fw-medium" htmlFor="sku">
                Артикул (SKU) <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                id="sku"
                className="form-control"
                placeholder="Например, BRP-CVR-035"
                maxLength={100}
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="col-12 col-md-7">
              <label className="form-label fw-medium" htmlFor="categoryName">
                Категория <span className="text-danger">*</span>
              </label>
              <select
                id="categoryName"
                className="form-select"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                required
                disabled={loading}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label fw-medium" htmlFor="name">
              Наименование <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              id="name"
              className="form-control"
              placeholder="Название товара"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="mb-4">
            <label className="form-label fw-medium" htmlFor="description">
              Описание
            </label>
            <textarea
              id="description"
              className="form-control"
              rows={3}
              maxLength={1000}
              placeholder="Краткие характеристики или примечание..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={loading}
            ></textarea>
          </div>

          <div className="row g-3 pb-4 mb-4 border-bottom">
            <div className="col-6 col-md-3">
              <label className="form-label fw-medium" htmlFor="weight">
                Вес
              </label>
              <div className="input-group">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  id="weight"
                  className="form-control"
                  placeholder="0.00"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  disabled={loading}
                />
                <span className="input-group-text bg-light text-muted">кг</span>
              </div>
            </div>

            <div className="col-6 col-md-3">
              <label className="form-label fw-medium" htmlFor="width">
                Ширина
              </label>
              <div className="input-group">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  id="width"
                  className="form-control"
                  placeholder="0"
                  value={width}
                  onChange={(e) => setWidth(e.target.value)}
                  disabled={loading}
                />
                <span className="input-group-text bg-light text-muted">см</span>
              </div>
            </div>

            <div className="col-6 col-md-3">
              <label className="form-label fw-medium" htmlFor="depth">
                Глубина
              </label>
              <div className="input-group">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  id="depth"
                  className="form-control"
                  placeholder="0"
                  value={depth}
                  onChange={(e) => setDepth(e.target.value)}
                  disabled={loading}
                />
                <span className="input-group-text bg-light text-muted">см</span>
              </div>
            </div>

            <div className="col-6 col-md-3">
              <label className="form-label fw-medium" htmlFor="height">
                Высота
              </label>
              <div className="input-group">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  id="height"
                  className="form-control"
                  placeholder="0"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  disabled={loading}
                />
                <span className="input-group-text bg-light text-muted">см</span>
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              {isEdit && canManage && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="btn btn-outline-danger d-inline-flex align-items-center justify-content-center gap-2 px-3"
                  style={{ minWidth: '150px' }}
                  disabled={loading}
                >
                  <i className="bi bi-trash"></i>
                  <span>Удалить товар</span>
                </button>
              )}
            </div>

            <div className="d-flex flex-wrap align-items-stretch gap-2 ms-auto">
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
          </div>
        </form>
      </div>
    </div>
  );
}
