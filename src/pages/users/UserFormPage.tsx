import { useEffect, useState, type SyntheticEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { userService } from '../../services/userService';
import { ALL_ROLES, ROLE_LABELS, type Role } from '../../types/user';
import {getErrorMessage} from "../../utils/errorUtils.ts";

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
                await userService.update(Number(id), {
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
            setErrorMessage(getErrorMessage(err,'Ошибка при сохранении пользователя'));
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!id) return;
        if (!window.confirm('Вы уверены, что хотите удалить пользователя? Это действие нельзя будет отменить.')) {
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
        <div className="container" style={{ maxWidth: '700px' }}>
            <div className="card card-custom p-4">
                <h1 className="text-center mb-4">
                    <i className={`bi ${isEdit ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`}></i>
                    {isEdit ? 'Редактировать пользователя' : 'Создать пользователя'}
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
                        <label className="form-label" htmlFor="username">
                            <i className="bi bi-person-badge me-1"></i> Логин
                        </label>
                        <input
                            type="text"
                            id="username"
                            className="form-control"
                            minLength={3}
                            maxLength={50}
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            disabled={loading}
                            aria-label="Логин пользователя"
                        />
                    </div>

                    {!isEdit && (
                        <div className="mb-3">
                            <label className="form-label" htmlFor="password">
                                <i className="bi bi-key me-1"></i> Пароль
                            </label>
                            <input
                                type="password"
                                id="password"
                                className="form-control"
                                minLength={6}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                disabled={loading}
                                aria-label="Пароль пользователя"
                            />
                        </div>
                    )}

                    <div className="row">
                        <div className="col-md-6 mb-3">
                            <label className="form-label" htmlFor="firstName">
                                <i className="bi bi-person me-1"></i> Имя
                            </label>
                            <input
                                type="text"
                                id="firstName"
                                className="form-control"
                                maxLength={100}
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                disabled={loading}
                                aria-label="Имя пользователя"
                            />
                        </div>
                        <div className="col-md-6 mb-3">
                            <label className="form-label" htmlFor="lastName">
                                <i className="bi bi-person me-1"></i> Фамилия
                            </label>
                            <input
                                type="text"
                                id="lastName"
                                className="form-control"
                                maxLength={100}
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                disabled={loading}
                                aria-label="Фамилия пользователя"
                            />
                        </div>
                    </div>

                    <div className="mb-3">
                        <label className="form-label" htmlFor="role">
                            <i className="bi bi-shield me-1"></i> Роль
                        </label>
                        <select
                            id="role"
                            className="form-select"
                            value={role}
                            onChange={(e) => setRole(e.target.value as Role)}
                            required
                            disabled={loading}
                            aria-label="Роль пользователя"
                        >
                            {ALL_ROLES.map((r) => (
                                <option key={r} value={r}>
                                    {ROLE_LABELS[r]} ({r})
                                </option>
                            ))}
                        </select>
                    </div>

                    {isEdit && id && (
                        <div className="mt-4">
                            <Link
                                to={`/users/change-password/${id}${queryString}`}
                                className="btn btn-outline-warning w-100"
                            >
                                <i className="bi bi-key me-1"></i> Сменить пароль
                            </Link>
                        </div>
                    )}

                    <div className="d-flex gap-2 mt-3">
                        <button type="submit" className="btn btn-primary flex-fill" disabled={loading}>
                            <i className="bi bi-check-lg me-1"></i> Сохранить
                        </button>
                        <Link to={backUrl} className="btn btn-outline-secondary flex-fill">
                            <i className="bi bi-x-lg me-1"></i> Отмена
                        </Link>
                    </div>
                </form>

                {isEdit && (
                    <div className="mt-4">
                        <button
                            type="button"
                            onClick={handleDelete}
                            className="btn btn-danger w-100"
                            disabled={loading}
                        >
                            <i className="bi bi-trash3 me-1"></i> Удалить пользователя
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
