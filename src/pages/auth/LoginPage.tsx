import { useState, type SyntheticEvent } from 'react';
import { authService } from '../../services/authService.ts';
import type { AuthUserResponse } from '../../types/auth.ts';

interface LoginPageProps {
    onLoginSuccess: (user: AuthUserResponse) => void;
    loggedOut?: boolean;
}

export function LoginPage({ onLoginSuccess, loggedOut }: LoginPageProps) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();
        setError(false);
        setLoading(true);

        try {
            await authService.login(username, password, rememberMe);
            const user = await authService.getCurrentUser();
            onLoginSuccess(user);
        } catch {
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-md-4">
                        <div className="card login-card shadow">
                            <div className="card-body p-5 text-center">
                                <i className="bi bi-box-seam login-icon mb-3 d-block"></i>
                                <h3 className="mb-4">WMS Склад</h3>

                                {error && (
                                    <div className="alert alert-danger py-2">
                                        <i className="bi bi-exclamation-triangle me-1"></i> Неверный логин или пароль
                                    </div>
                                )}

                                {loggedOut && !error && (
                                    <div className="alert alert-success py-2">
                                        <i className="bi bi-check-circle me-1"></i> Вы вышли из системы
                                    </div>
                                )}

                                <form onSubmit={handleSubmit}>
                                    <div className="mb-3 text-start">
                                        <label className="form-label">
                                            <i className="bi bi-person me-1"></i> Логин
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Введите логин"
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            required
                                            autoFocus
                                            aria-label="Логин"
                                        />
                                    </div>

                                    <div className="mb-4 text-start">
                                        <label className="form-label">
                                            <i className="bi bi-lock me-1"></i> Пароль
                                        </label>
                                        <input
                                            type="password"
                                            className="form-control"
                                            placeholder="Введите пароль"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                            aria-label="Пароль"
                                        />
                                    </div>

                                    <div className="mb-3 form-check text-start">
                                        <input
                                            type="checkbox"
                                            className="form-check-input"
                                            id="rememberMe"
                                            checked={rememberMe}
                                            onChange={(e) => setRememberMe(e.target.checked)}
                                        />
                                        <label className="form-check-label" htmlFor="rememberMe">
                                            Запомнить меня
                                        </label>
                                    </div>

                                    <button type="submit" className="btn btn-secondary w-100 py-2" disabled={loading}>
                                        <i className="bi bi-box-arrow-in-right me-1"></i>{' '}
                                        {loading ? 'Вход...' : 'Войти'}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
