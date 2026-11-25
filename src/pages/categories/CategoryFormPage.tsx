import { useEffect, useState, type SyntheticEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { categoryService } from '../../services/categoryService.ts';
import type { AuthUserResponse } from '../../types/auth.ts';
import { canManageCatalog } from '../../utils/permissions';
import { getErrorMessage } from '../../utils/errorUtils';

interface CategoryFormPageProps {
    user: AuthUserResponse;
}

export function CategoryFormPage({ user }: CategoryFormPageProps) {
    const { id } = useParams<{ id: string }>();
    const isEdit = Boolean(id);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const backUrl = searchParams.toString() ? `/categories?${searchParams.toString()}` : '/categories';

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const canManage = canManageCatalog(user);

    useEffect(() => {
        if (isEdit && id) {
            setLoading(true);
            categoryService
                .getById(Number(id))
                .then((cat) => {
                    setName(cat.name);
                    setDescription(cat.description || '');
                })
                .catch(() => setErrorMessage('Категория не найдена'))
                .finally(() => setLoading(false));
        }
    }, [id, isEdit]);

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();
        setErrorMessage(null);
        setLoading(true);

        try {
            if (isEdit && id) {
                await categoryService.update(Number(id), { name, description });
            } else {
                await categoryService.create({ name, description });
            }
            navigate(backUrl);
        } catch (err) {
            setErrorMessage(getErrorMessage(err, 'Ошибка при сохранении категории'));
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!id) return;
        if (!window.confirm('Вы уверены, что хотите удалить категорию? Это действие нельзя будет отменить.')) {
            return;
        }
        setLoading(true);
        try {
            await categoryService.delete(Number(id));
            navigate(backUrl);
        } catch (err) {
            setErrorMessage(getErrorMessage(err, 'Не удалось удалить категорию'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: '700px' }}>
            <div className="card card-custom p-4">
                <h1 className="text-center mb-4">
                    <i className={`bi ${isEdit ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`}></i>
                    {isEdit ? 'Редактировать категорию' : 'Создать категорию'}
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

                <form onSubmit={handleSubmit}>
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
                            maxLength={100}
                            required
                            disabled={loading}
                            aria-label="Название категории"
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label" htmlFor="description">
                            <i className="bi bi-file-text me-1"></i> Описание
                        </label>
                        <textarea
                            id="description"
                            className="form-control"
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            maxLength={500}
                            disabled={loading}
                            aria-label="Описание категории"
                        ></textarea>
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
                            <i className="bi bi-trash3 me-1"></i> Удалить категорию
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
