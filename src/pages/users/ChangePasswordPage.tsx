import { useState, type SyntheticEvent } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { userService } from '../../services/userService';
import { getErrorMessage } from '../../utils/errorUtils.ts';

export function ChangePasswordPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const isTsd = location.pathname.startsWith('/tsd');
  const isAdminReset = Boolean(id) && !isTsd;

  const queryString = searchParams.toString() ? `?${searchParams.toString()}` : '';

  const cancelUrl = isAdminReset
    ? `/users/edit/${id}${queryString}`
    : isTsd
      ? '/tsd/tasks'
      : '/tasks';

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      const payload = { oldPassword, newPassword };
      if (isAdminReset && id) {
        await userService.changePasswordForUser(Number(id), payload);
      } else {
        await userService.changeOwnPassword(payload);
      }
      navigate(cancelUrl);
    } catch (err) {
      setErrorMessage(getErrorMessage(err, 'Ошибка при смене пароля'));
    } finally {
      setLoading(false);
    }
  };

  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  return (
    <div className={`container ${isTsd ? 'mt-3' : 'py-3'}`} style={{ maxWidth: '560px' }}>
      <div className="card card-custom p-4">
        <div className="pb-3 mb-4 border-bottom">
          <h1 className="h4 mb-0 fw-bold text-dark">Смена пароля</h1>
          <div className="text-muted small mt-2">
            Укажите текущий пароль и задайте новый (минимум 6 символов)
          </div>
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
            <label htmlFor="oldPassword" className="form-label fw-medium">
              Старый пароль <span className="text-danger">*</span>
            </label>
            <div className="input-group">
              <input
                type={showOldPassword ? 'text' : 'password'}
                id="oldPassword"
                className="form-control border-end-0"
                placeholder="Введите текущий пароль"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                required
                disabled={loading}
              />
              <button
                type="button"
                className="btn bg-white border border-start-0 text-secondary px-3"
                onClick={() => setShowOldPassword((prev) => !prev)}
                tabIndex={-1}
                disabled={loading}
                title={showOldPassword ? 'Скрыть пароль' : 'Показать пароль'}
                aria-label={showOldPassword ? 'Скрыть пароль' : 'Показать пароль'}
              >
                <i className={`bi ${showOldPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
              </button>
            </div>
          </div>

          <div className="mb-4 pb-4 border-bottom">
            <label htmlFor="newPassword" className="form-label fw-medium">
              Новый пароль <span className="text-danger">*</span>
            </label>
            <div className="input-group">
              <input
                type={showNewPassword ? 'text' : 'password'}
                id="newPassword"
                className="form-control border-end-0"
                placeholder="Минимум 6 символов"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                disabled={loading}
              />
              <button
                type="button"
                className="btn bg-white border border-start-0 text-secondary px-3"
                onClick={() => setShowNewPassword((prev) => !prev)}
                tabIndex={-1}
                disabled={loading}
                title={showNewPassword ? 'Скрыть пароль' : 'Показать пароль'}
                aria-label={showNewPassword ? 'Скрыть пароль' : 'Показать пароль'}
              >
                <i className={`bi ${showNewPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
              </button>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-stretch justify-content-end gap-2">
            <Link
              to={cancelUrl}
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
              <span>Сохранить</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
