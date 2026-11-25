import { useEffect, useState, type SyntheticEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { canManageCatalog } from '../../utils/permissions';
import type { CategoryResponse } from '../../types/category';
import type { ProductRequest } from '../../types/product';
import type { AuthUserResponse } from '../../types/auth';
import {getErrorMessage} from "../../utils/errorUtils.ts";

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

    // Загрузка списка категорий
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

    // Загрузка товара при редактировании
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
                await productService.update(Number(id), payload);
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
        if (!window.confirm('Вы уверены, что хотите удалить товар? Это действие нельзя будет отменить.')) {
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
        <div className="container" style={{ maxWidth: '700px' }}>
            <div className="card card-custom p-4">
                <h1 className="text-center mb-4">
                    <i className={`bi ${isEdit ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`}></i>
                    {isEdit ? 'Редактировать товар' : 'Создать товар'}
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
                    <div className="mb-3">
                        <label className="form-label" htmlFor="sku">
                            <i className="bi bi-upc-scan me-1"></i> SKU
                        </label>
                        <input
                            type="text"
                            id="sku"
                            className="form-control"
                            maxLength={100}
                            value={sku}
                            onChange={(e) => setSku(e.target.value)}
                            required
                            disabled={loading}
                            aria-label="SKU товара"
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label" htmlFor="name">
                            <i className="bi bi-tag me-1"></i> Название
                        </label>
                        <input
                            type="text"
                            id="name"
                            className="form-control"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            disabled={loading}
                            aria-label="Название товара"
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label" htmlFor="categoryName">
                            <i className="bi bi-folder me-1"></i> Категория
                        </label>
                        <select
                            id="categoryName"
                            className="form-select"
                            value={categoryName}
                            onChange={(e) => setCategoryName(e.target.value)}
                            required
                            disabled={loading}
                            aria-label="Категория товара"
                        >
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.name}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="mb-3">
                        <label className="form-label" htmlFor="description">
                            <i className="bi bi-file-text me-1"></i> Описание
                        </label>
                        <textarea
                            id="description"
                            className="form-control"
                            rows={3}
                            maxLength={1000}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            disabled={loading}
                            aria-label="Описание товара"
                        ></textarea>
                    </div>

                    <div className="row">
                        <div className="col-md-6 mb-3">
                            <label className="form-label" htmlFor="weight">
                                <i className="bi bi-balance me-1"></i> Вес (кг)
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                id="weight"
                                className="form-control"
                                value={weight}
                                onChange={(e) => setWeight(e.target.value)}
                                disabled={loading}
                                aria-label="Вес товара в килограммах"
                            />
                        </div>
                    </div>

                    <div className="row">
                        <div className="col-md-4 mb-3">
                            <label className="form-label" htmlFor="width">
                                <i className="bi bi-aspect-ratio me-1"></i> Ширина
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                id="width"
                                className="form-control"
                                value={width}
                                onChange={(e) => setWidth(e.target.value)}
                                disabled={loading}
                                aria-label="Ширина товара в сантиметрах"
                            />
                        </div>
                        <div className="col-md-4 mb-3">
                            <label className="form-label" htmlFor="height">
                                <i className="bi bi-aspect-ratio me-1"></i> Высота
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                id="height"
                                className="form-control"
                                value={height}
                                onChange={(e) => setHeight(e.target.value)}
                                disabled={loading}
                                aria-label="Высота товара в сантиметрах"
                            />
                        </div>
                        <div className="col-md-4 mb-3">
                            <label className="form-label" htmlFor="depth">
                                <i className="bi bi-aspect-ratio me-1"></i> Глубина
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                id="depth"
                                className="form-control"
                                value={depth}
                                onChange={(e) => setDepth(e.target.value)}
                                disabled={loading}
                                aria-label="Глубина товара в сантиметрах"
                            />
                        </div>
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
                            <i className="bi bi-trash3 me-1"></i> Удалить товар
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}