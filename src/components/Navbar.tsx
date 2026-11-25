import {useState, useRef, useEffect} from 'react';
import {Link, NavLink} from 'react-router-dom';
import type {AuthUserResponse} from '../types/auth';

interface NavbarProps {
    user: AuthUserResponse;
    onLogout: () => void;
}

export function Navbar({user, onLogout}: NavbarProps) {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const isAdmin = user.roles.includes('ROLE_ADMIN');

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const navLinkClass = ({isActive}: { isActive: boolean }) =>
        `text-dark text-decoration-none fw-medium small px-3 py-1 rounded-pill hover-bg-light ${
            isActive ? 'bg-light fw-bold' : ''
        }`;

    return (
        <nav className="navbar navbar-light bg-white shadow-sm mb-4 border-bottom">
            <div className="container d-flex justify-content-between align-items-center py-2">
                <Link to="/tasks" className="btn btn-outline-secondary btn-sm" title="На главную">
                    <i className="bi bi-house-door"></i>
                </Link>

                <div className="d-flex gap-1 flex-wrap">
                    <NavLink to="/categories" className={navLinkClass}>
                        Категории
                    </NavLink>
                    <NavLink to="/products" className={navLinkClass}>
                        Товары
                    </NavLink>
                    <NavLink to="/stocks" className={navLinkClass}>
                        Запасы
                    </NavLink>
                    <NavLink to="/locations" className={navLinkClass}>
                        Локации
                    </NavLink>
                    <NavLink to="/tasks" className={navLinkClass}>
                        Задачи
                    </NavLink>
                    <NavLink to="/orders" className={navLinkClass}>
                        Заказы
                    </NavLink>
                    {isAdmin && (
                        <NavLink to="/users" className={navLinkClass}>
                            Пользователи
                        </NavLink>
                    )}
                </div>

                <div className="dropdown" ref={dropdownRef}>
                    <button
                        className="btn btn-link text-dark text-decoration-none dropdown-toggle"
                        type="button"
                        onClick={() => setDropdownOpen((prev) => !prev)}
                        aria-expanded={dropdownOpen}
                    >
                        <i className="bi bi-person-circle me-1"></i>
                        <span>{user.username}</span>
                    </button>

                    <ul
                        className={`dropdown-menu dropdown-menu-end shadow-sm ${dropdownOpen ? 'show' : ''}`}
                        style={{right: 0, left: 'auto'}}
                    >
                        <li>
              <span className="dropdown-item-text text-muted small">
                {user.roles.join(', ')}
              </span>
                        </li>
                        <li>
                            <hr className="dropdown-divider"/>
                        </li>
                        <li>
                            <Link
                                className="dropdown-item"
                                to="/tsd/tasks"
                                onClick={() => setDropdownOpen(false)}
                            >
                                <i className="bi bi-upc-scan me-1"></i> Режим ТСД
                            </Link>
                        </li>

                        <li>
                            <Link
                                className="dropdown-item"
                                to="/users/change-password/self"
                                onClick={() => setDropdownOpen(false)}
                            >
                                <i className="bi bi-key me-1"></i> Сменить пароль
                            </Link>
                        </li>

                        <li>
                            <button
                                type="button"
                                className="dropdown-item text-danger"
                                onClick={() => {
                                    setDropdownOpen(false);
                                    onLogout();
                                }}
                            >
                                <i className="bi bi-box-arrow-right me-1"></i> Выйти
                            </button>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
}
