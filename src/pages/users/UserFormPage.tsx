import { useEffect, useState, type SyntheticEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { userService } from '../../services/userService';
import { ALL_ROLES, ROLE_LABELS, type Role } from '../../types/user';
import { getErrorMessage } from '../../utils/errorUtils.ts';

export function UserFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const queryString = searchParams.toString() ? `?${searchParams.toString()}` : '';
  const backUrl = `/users${queryString}`;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState<Role>('PICKER');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit && id) {
      setLoading(true);
      userService
        .getById(Number(id))
        .then((u) => {
          setUsername(u.username);
          setFirstName(u.firstName || '');
          setLastName(u.lastName || '');
          setRole(u.role);
        })
        .catch(() => setErrorMessage('Пользователь не найден'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      if (isEdit && id) {
        await userService.replace(Number(id), {
          username: username.trim(),
          firstName: firstName.trim() || null,
          lastName: lastName.trim() || null,
          role,
        });
      } else {
        await userService.create({
          username: username.trim(),
          password,
          firstName: firstName.trim() || null,
          lastName: lastName.trim() || null,
          role,
        });
      }
      navigate(backUrl);
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'Ошибка при сохранении пользователя'));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    if (
      !window.confirm(
        'Вы уверены, что хотите удалить пользователя? Это действие нельзя будет отменить.'
      )
    ) {
      return;
    }

    setLoading(true);
    try {
      await userService.delete(Number(id));
      navigate(backUrl);
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'Не удалось удалить пользователя'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-3" style={{ maxWidth: '760px' }}>
      <div className="card card-custom p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-3 mb-4 border-bottom">
          <div>
            <h1 className="h4 mb-0 fw-bold text-dark">
              {isEdit ? 'Редактирование пользователя' : 'Новый пользователь'}
            </h1>
            {isEdit && username && <div className="text-muted small mt-2">Логин: {username}</div>}
          </div>

          {isEdit && id && (
            <Link
              to={`/users/change-password/${id}${queryString}`}
              className="btn btn-outline-secondary d-inline-flex align-items-center justify-content-center gap-2 text-nowrap px-3"
            >
              <i className="bi bi-key"></i>
              <span>Сменить пароль</span>
            </Link>
          )}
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
            <div className={isEdit ? 'col-12 col-md-6' : 'col-12 col-md-6'}>
              <label className="form-label fw-medium" htmlFor="username">
                Логин <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                id="username"
                className="form-control"
                placeholder="Например, ivanov"
                minLength={3}
                maxLength={50}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            {!isEdit ? (
              <div className="col-12 col-md-6">
                <label className="form-label fw-medium" htmlFor="password">
                  Пароль <span className="text-danger">*</span>
                </label>
                <input
                  type="password"
                  id="password"
                  className="form-control"
                  placeholder="Минимум 6 символов"
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
            ) : (
              <div className="col-12 col-md-6">
                <label className="form-label fw-medium" htmlFor="role">
                  Роль <span className="text-danger">*</span>
                </label>
                <select
                  id="role"
                  className="form-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value as Role)}
                  required
                  disabled={loading}
                >
                  {ALL_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="row g-3 mb-3">
            <div className="col-12 col-md-6">
              <label className="form-label fw-medium" htmlFor="firstName">
                Имя
              </label>
              <input
                type="text"
                id="firstName"
                className="form-control"
                placeholder="Иван"
                maxLength={100}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label fw-medium" htmlFor="lastName">
                Фамилия
              </label>
              <input
                type="text"
                id="lastName"
                className="form-control"
                placeholder="Иванов"
                maxLength={100}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          {!isEdit && (
            <div className="row g-3 mb-4 pb-4 border-bottom">
              <div className="col-12 col-md-6">
                <label className="form-label fw-medium" htmlFor="role">
                  Роль <span className="text-danger">*</span>
                </label>
                <select
                  id="role"
                  className="form-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value as Role)}
                  required
                  disabled={loading}
                >
                  {ALL_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {isEdit && <div className="mb-4 pb-2 border-bottom"></div>}

          <div className="d-flex flex-wrap align-items-stretch justify-content-between gap-2">
            <div>
              {isEdit && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="btn btn-outline-danger d-inline-flex align-items-center justify-content-center gap-2"
                  style={{ width: '150px' }}
                  disabled={loading}
                >
                  <i className="bi bi-trash"></i>
                  <span>Удалить</span>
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
