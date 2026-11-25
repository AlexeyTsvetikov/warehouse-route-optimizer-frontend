import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { canManageCatalog } from '../utils/permissions';
import type { AuthUserResponse } from '../types/auth';

interface TsdLayoutProps {
    user: AuthUserResponse;
    onLogout: () => void;
}

export function TsdLayout({ user, onLogout }: TsdLayoutProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    const canManage = canManageCatalog(user);
    const closeMenu = () => setMenuOpen(false);

    return (
        <div className="min-vh-100 pb-4">
            {/* Верхняя панель */}
            <nav className="navbar navbar-light bg-white shadow-sm border-bottom">
                <div
                    className="container-fluid d-flex justify-content-between align-items-center"
                    style={{ maxWidth: '600px' }}
                >
                    <button
                        className="btn btn-outline-secondary"
                        type="button"
                        onClick={() => setMenuOpen(true)}
                    >
                        <i className="bi bi-list me-1"></i> Меню
                    </button>

                    <Link
                        to="/tsd/tasks"
                        className="navbar-brand fw-bold text-dark m-0"
                        style={{ fontSize: '1.5rem' }}
                    >
                        <i className="bi bi-upc-scan me-1"></i> TSD
                    </Link>

                    <div className="position-relative">
                        <button
                            className="btn btn-link text-dark text-decoration-none dropdown-toggle"
                            type="button"
                            onClick={() => setProfileOpen((prev) => !prev)}
                            onBlur={() => setTimeout(() => setProfileOpen(false), 150)}
                        >
                            <i className="bi bi-person-circle me-1"></i> {user.username}
                        </button>

                        {profileOpen && (
                            <ul
                                className="dropdown-menu dropdown-menu-end show"
                                style={{ position: 'absolute', right: 0, top: '100%' }}
                            >
                                <li>
                                    <span className="dropdown-item-text fw-bold">{user.username}</span>
                                </li>
                                <li>
                                    <span className="dropdown-item-text text-muted small">
                                        {user.roles?.join(', ')}
                                    </span>
                                </li>
                                <li>
                                    <hr className="dropdown-divider" />
                                </li>
                                {canManage && (
                                    <li>
                                        <Link className="dropdown-item" to="/tasks">
                                            <i className="bi bi-display me-1"></i> Полная версия
                                        </Link>
                                    </li>
                                )}
                                <li>
                                    <Link className="dropdown-item" to="/tsd/change-password">
                                        <i className="bi bi-key me-1"></i> Сменить пароль
                                    </Link>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        onMouseDown={onLogout}
                                        className="dropdown-item text-danger"
                                    >
                                        <i className="bi bi-box-arrow-right me-1"></i> Выйти
                                    </button>
                                </li>
                            </ul>
                        )}
                    </div>
                </div>
            </nav>

            {/* Выезжающее меню (Offcanvas) */}
            {menuOpen && (
                <>
                    <div
                        className="offcanvas offcanvas-start show"
                        tabIndex={-1}
                        style={{ visibility: 'visible', width: '280px' }}
                    >
                        <div className="offcanvas-header border-bottom">
                            <h5 className="offcanvas-title">Меню ТСД</h5>
                            <button
                                type="button"
                                className="btn-close"
                                onClick={closeMenu}
                                aria-label="Закрыть"
                            ></button>
                        </div>
                        <div className="offcanvas-body p-0">
                            <div className="list-group list-group-flush">
                                {[
                                    { to: '/tsd/tasks', icon: 'bi-house-door', label: 'Главная', end: true },
                                    null,
                                    { to: '/tsd/tasks', icon: 'bi-check2-square', label: 'Задачи' },
                                    { to: '/tsd/tasks/route', icon: 'bi-signpost-split', label: 'Маршрут' },
                                    { to: '/tsd/products', icon: 'bi-box-seam', label: 'Товары' },
                                    { to: '/tsd/stocks', icon: 'bi-grid-3x2', label: 'Запасы' },
                                    { to: '/tsd/categories', icon: 'bi-folder2-open', label: 'Категории' },
                                    { to: '/tsd/locations', icon: 'bi-geo-alt', label: 'Локации' },
                                    { to: '/tsd/orders', icon: 'bi-truck', label: 'Заказы' },
                                ].map((item, idx) =>
                                    item === null ? (
                                        <div key={`sep-${idx}`} className="border-bottom my-1" />
                                    ) : (
                                        <NavLink
                                            key={item.label}
                                            to={item.to}
                                            end={item.end}
                                            onClick={closeMenu}
                                            className={({ isActive }) =>
                                                `list-group-item list-group-item-action border-0 text-dark ${
                                                    isActive && !item.end ? 'bg-light fw-bold' : ''
                                                } ${item.end ? 'fw-bold' : ''}`
                                            }
                                            style={{ padding: '14px 20px', fontSize: '1.1rem' }}
                                        >
                                            <i
                                                className={`bi ${item.icon} me-2`}
                                                style={{
                                                    width: '24px',
                                                    textAlign: 'center',
                                                    display: 'inline-block',
                                                }}
                                            ></i>
                                            {item.label}
                                        </NavLink>
                                    )
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="offcanvas-backdrop fade show" onClick={closeMenu}></div>
                </>
            )}

            {/* Основной контент экрана ТСД */}
            <div className="container mt-3" style={{ maxWidth: '600px' }}>
                <Outlet />
            </div>
        </div>
    );
}
