import { useState, useRef, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import type { AuthUserResponse } from '../types/auth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface NavbarProps {
  user: AuthUserResponse;
  onLogout: () => void;
}

const ROLE_DISPLAY_NAMES: Record<string, string> = {
  ROLE_ADMIN: 'Администратор',
  ROLE_MANAGER: 'Менеджер',
  ROLE_DISPATCHER: 'Диспетчер',
  ROLE_OPERATOR: 'Оператор',
  ROLE_PICKER: 'Сборщик',
  ROLE_DRIVER: 'Водитель',
};

export function Navbar({ user, onLogout }: NavbarProps) {
  useDocumentTitle();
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

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `btn btn-sm px-3 py-1 ${
      isActive
        ? 'btn-light border text-dark fw-semibold'
        : 'text-secondary fw-medium nav-item-clean'
    }`;

  const readableRoles = user.roles
    .map((r) => ROLE_DISPLAY_NAMES[r] ?? r.replace('ROLE_', ''))
    .join(', ');

  return (
    <nav className="navbar navbar-light bg-white shadow-sm mb-3 border-bottom sticky-top">
      <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2 py-1">
        <Link
          to="/tasks"
          className="text-decoration-none d-inline-flex align-items-center gap-2 text-dark fw-bold"
          style={{ fontSize: '1.25rem' }}
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-success"
          >
            <path stroke="none" d="M0 0h24v24H0z" fill="none" />
            <path d="M3 21v-13l9 -4l9 4v13" />
            <path d="M13 13h4v8h-10v-6h6" />
            <path d="M13 21v-9a1 1 0 0 0 -1 -1h-2a1 1 0 0 0 -1 1v3" />
          </svg>
          <span>Логистика</span>
        </Link>

        <div className="d-flex align-items-center gap-1 flex-wrap">
          <NavLink to="/tasks" className={navLinkClass}>
            Задачи
          </NavLink>
          <NavLink to="/orders" className={navLinkClass}>
            Заказы
          </NavLink>
          <span className="vr mx-1 text-muted opacity-25"></span>
          <NavLink to="/stocks" className={navLinkClass}>
            Запасы
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            Товары
          </NavLink>
          <NavLink to="/categories" className={navLinkClass}>
            Категории
          </NavLink>
          <NavLink to="/locations" className={navLinkClass}>
            Локации
          </NavLink>
          <span className="vr mx-1 text-muted opacity-25"></span>
          {isAdmin && (
            <NavLink to="/users" className={navLinkClass}>
              Пользователи
            </NavLink>
          )}
        </div>

        <div className="dropdown" ref={dropdownRef}>
          <button
            className={`btn btn-sm text-dark d-inline-flex align-items-center gap-2 px-3 py-1 dropdown-toggle ${
              dropdownOpen ? 'btn-light border' : 'nav-item-clean'
            }`}
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
          >
            <i className="bi bi-person-circle text-secondary"></i>
            <span className="fw-medium">{user.username}</span>
          </button>

          <ul
            className={`dropdown-menu dropdown-menu-end shadow-sm border mt-2 ${
              dropdownOpen ? 'show' : ''
            }`}
            style={{ right: 0, left: 'auto', minWidth: '210px' }}
          >
            <li className="px-3 py-2">
              <div className="fw-semibold text-dark small">{user.username}</div>
              <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                {readableRoles}
              </div>
            </li>
            <li>
              <hr className="dropdown-divider my-1" />
            </li>
            <li>
              <Link
                className="dropdown-item d-flex align-items-center gap-2 py-2 small"
                to="/tsd/tasks"
                onClick={() => setDropdownOpen(false)}
              >
                <i className="bi bi-upc-scan text-secondary"></i>
                <span>Режим ТСД</span>
              </Link>
            </li>
            <li>
              <Link
                className="dropdown-item d-flex align-items-center gap-2 py-2 small"
                to="/users/change-password/self"
                onClick={() => setDropdownOpen(false)}
              >
                <i className="bi bi-key text-secondary"></i>
                <span>Сменить пароль</span>
              </Link>
            </li>
            <li>
              <hr className="dropdown-divider my-1" />
            </li>
            <li>
              <button
                type="button"
                className="dropdown-item d-flex align-items-center gap-2 py-2 small text-danger"
                onClick={() => {
                  setDropdownOpen(false);
                  onLogout();
                }}
              >
                <i className="bi bi-box-arrow-right"></i>
                <span>Выйти</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
