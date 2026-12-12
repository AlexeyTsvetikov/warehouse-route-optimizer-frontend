import { useState, type SyntheticEvent, useEffect } from 'react';
import { authService } from '../../services/authService.ts';
import type { AuthUserResponse } from '../../types/auth.ts';

interface LoginPageProps {
  onLoginSuccess: (user: AuthUserResponse) => void;
  loggedOut?: boolean;
}

export function LoginPage({ onLoginSuccess, loggedOut }: LoginPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = 'Вход — Логистика';
  }, []);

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
    <div className="min-vh-100 d-flex align-items-center py-4">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-sm-9 col-md-6 col-lg-4">
            <div className="card login-card shadow-sm border-0">
              <div className="card-body p-4 p-sm-5">
                <div className="text-center mb-4">
                  <div className="d-inline-flex align-items-center justify-content-center text-success mb-2">
                    <svg
                      width="44"
                      height="44"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                      <path d="M3 21v-13l9 -4l9 4v13" />
                      <path d="M13 13h4v8h-10v-6h6" />
                      <path d="M13 21v-9a1 1 0 0 0 -1 -1h-2a1 1 0 0 0 -1 1v3" />
                    </svg>
                  </div>
                  <h1 className="h4 fw-bold text-dark mb-1">Логистика</h1>
                  <div className="text-muted small">Система складского учёта</div>
                </div>

                {error && (
                  <div className="alert alert-danger py-2 px-3 small d-flex align-items-center gap-2 mb-3">
                    <i className="bi bi-exclamation-triangle"></i>
                    <span>Неверный логин или пароль</span>
                  </div>
                )}

                {loggedOut && !error && (
                  <div className="alert alert-success py-2 px-3 small d-flex align-items-center gap-2 mb-3">
                    <i className="bi bi-check-circle"></i>
                    <span>Вы вышли из системы</span>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label fw-medium" htmlFor="loginUsername">
                      Логин
                    </label>
                    <input
                      type="text"
                      id="loginUsername"
                      className="form-control"
                      placeholder="Введите логин"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      autoFocus
                      disabled={loading}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-medium" htmlFor="loginPassword">
                      Пароль
                    </label>
                    <div className="input-group">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        id="loginPassword"
                        className="form-control border-end-0"
                        placeholder="Введите пароль"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={loading}
                      />
                      <button
                        type="button"
                        className="btn bg-white border border-start-0 text-secondary px-3"
                        onClick={() => setShowPassword((prev) => !prev)}
                        tabIndex={-1}
                        disabled={loading}
                        title={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                        aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                      >
                        <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                      </button>
                    </div>
                  </div>

                  <div className="mb-4 form-check">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id="rememberMe"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      disabled={loading}
                    />
                    <label className="form-check-label text-secondary small" htmlFor="rememberMe">
                      Запомнить меня
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-success w-100 py-2 fw-medium d-inline-flex align-items-center justify-content-center gap-2"
                    disabled={loading}
                  >
                    <i className="bi bi-box-arrow-in-right"></i>
                    <span>{loading ? 'Вход...' : 'Войти'}</span>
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
