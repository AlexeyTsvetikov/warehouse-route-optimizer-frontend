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
  const backUrl = searchParams.toString()
    ? `/categories?${searchParams.toString()}`
    : '/categories';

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
        await categoryService.replace(Number(id), { name, description });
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
    if (
      !window.confirm(
        'Вы уверены, что хотите удалить категорию? Это действие нельзя будет отменить.'
      )
    ) {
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
    <div className="container py-3" style={{ maxWidth: '760px' }}>
      <div className="card card-custom p-4">
        <div className="pb-3 mb-4 border-bottom">
          <h1 className="h4 mb-0 fw-bold text-dark">
            {isEdit ? 'Редактирование категории' : 'Новая категория'}
          </h1>
          {isEdit && name && <div className="text-muted small mt-2">{name}</div>}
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
          <div className="mb-3">
            <label className="form-label fw-medium" htmlFor="name">
              Название <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              id="name"
              className="form-control"
              placeholder="Например, Выхлопная система"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              required
              disabled={loading}
            />
          </div>

          <div className="mb-4 pb-4 border-bottom">
            <label className="form-label fw-medium" htmlFor="description">
              Описание
            </label>
            <textarea
              id="description"
              className="form-control"
              rows={3}
              placeholder="Краткое описание товаров, входящих в категорию..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={500}
              disabled={loading}
            ></textarea>
          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              {canManage && isEdit && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="btn btn-outline-danger d-inline-flex align-items-center justify-content-center gap-2 px-3"
                  style={{ minWidth: '170px' }}
                  disabled={loading}
                >
                  <i className="bi bi-trash"></i>
                  <span>Удалить категорию</span>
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
