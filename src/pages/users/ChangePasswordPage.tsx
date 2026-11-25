import { useState, type SyntheticEvent } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { userService } from '../../services/userService';
import {getErrorMessage} from "../../utils/errorUtils.ts";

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

    return (
        <div className={`container ${isTsd ? 'mt-3' : ''}`} style={{ maxWidth: '600px' }}>
            <div className="card card-custom p-4">
                <h1 className="text-center mb-4">
                    <i className="bi bi-key me-2"></i> Смена пароля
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
                        <label htmlFor="oldPassword" className="form-label">
                            Старый пароль
                        </label>
                        <input
                            type="password"
                            id="oldPassword"
                            className="form-control"
                            value={oldPassword}
                            onChange={(e) => setOldPassword(e.target.value)}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="newPassword" className="form-label">
                            Новый пароль
                        </label>
                        <input
                            type="password"
                            id="newPassword"
                            className="form-control"
                            minLength={6}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className="d-flex gap-2">
                        <button type="submit" className="btn btn-primary flex-fill" disabled={loading}>
                            <i className="bi bi-check-lg me-1"></i> Сменить пароль
                        </button>
                        <Link to={cancelUrl} className="btn btn-outline-secondary flex-fill">
                            <i className="bi bi-x-lg me-1"></i> Отмена
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
