import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { canManageCatalog } from '../utils/permissions';
import type { AuthUserResponse } from '../types/auth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface TsdLayoutProps {
  user: AuthUserResponse;
  onLogout: () => void;
}

interface MenuItem {
  to: string;
  icon: string;
  label: string;
  end?: boolean;
}

const MENU_ITEMS: (MenuItem | null)[] = [
  { to: '/tsd/tasks', icon: 'bi-check2-square', label: 'Задачи', end: true },
  { to: '/tsd/tasks/route', icon: 'bi-signpost-split', label: 'Маршрут' },
  null,
  { to: '/tsd/products', icon: 'bi-box-seam', label: 'Товары' },
  { to: '/tsd/stocks', icon: 'bi-table', label: 'Запасы' },
  { to: '/tsd/locations', icon: 'bi-geo-alt', label: 'Локации' },
  { to: '/tsd/orders', icon: 'bi-truck', label: 'Заказы' },
  { to: '/tsd/categories', icon: 'bi-tags', label: 'Категории' },
];

export function TsdLayout({ user, onLogout }: TsdLayoutProps) {
  useDocumentTitle();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const canManage = canManageCatalog(user);
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="min-vh-100 pb-4">
      <nav className="navbar navbar-light bg-white shadow-sm border-bottom sticky-top">
        <div
          className="container-fluid d-flex justify-content-between align-items-center"
          style={{ maxWidth: '600px' }}
        >
          <button
            className="btn btn-light border text-dark d-inline-flex align-items-center gap-2 px-3"
            type="button"
            onClick={() => setMenuOpen(true)}
          >
            <i className="bi bi-list fs-5 lh-1"></i>
            <span className="fw-medium">Меню</span>
          </button>

          <Link
            to="/tsd/tasks"
            className="navbar-brand fw-bold text-dark m-0 d-inline-flex align-items-center gap-2"
            style={{ fontSize: '1.25rem' }}
          >
            <i className="bi bi-upc-scan text-success"></i>
            <span>Терминал</span>
          </Link>

          <div className="position-relative">
            <button
              className="btn btn-light border text-dark d-inline-flex align-items-center gap-2 px-3 dropdown-toggle"
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              onBlur={() => setTimeout(() => setProfileOpen(false), 150)}
            >
              <i className="bi bi-person-circle text-secondary"></i>
              <span className="fw-medium">{user.username}</span>
            </button>

            {profileOpen && (
              <ul
                className="dropdown-menu dropdown-menu-end show shadow-sm border mt-1"
                style={{ position: 'absolute', right: 0, top: '100%', minWidth: '210px' }}
              >
                <li>
                  <div className="px-3 py-2">
                    <div className="fw-bold text-dark">{user.username}</div>
                    {user.roles && user.roles.length > 0 && (
                      <div className="text-muted small">{user.roles.join(', ')}</div>
                    )}
                  </div>
                </li>
                <li>
                  <hr className="dropdown-divider my-1" />
                </li>
                {canManage && (
                  <li>
                    <Link
                      className="dropdown-item d-flex align-items-center gap-2 py-2"
                      to="/tasks"
                    >
                      <i className="bi bi-display text-secondary"></i>
                      <span>Полная версия</span>
                    </Link>
                  </li>
                )}
                <li>
                  <Link
                    className="dropdown-item d-flex align-items-center gap-2 py-2"
                    to="/tsd/change-password"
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
                    onMouseDown={onLogout}
                    className="dropdown-item text-danger d-flex align-items-center gap-2 py-2"
                  >
                    <i className="bi bi-box-arrow-right"></i>
                    <span>Выйти</span>
                  </button>
                </li>
              </ul>
            )}
          </div>
        </div>
      </nav>

      {menuOpen && (
        <>
          <div
            className="offcanvas offcanvas-start show border-0 shadow"
            tabIndex={-1}
            style={{ visibility: 'visible', width: '280px' }}
          >
            <div className="offcanvas-header border-bottom py-3">
              <h5 className="offcanvas-title fw-bold mb-0">Меню</h5>
              <button
                type="button"
                className="btn-close"
                onClick={closeMenu}
                aria-label="Закрыть"
              ></button>
            </div>
            <div className="offcanvas-body p-2">
              <div className="d-flex flex-column gap-1">
                {MENU_ITEMS.map((item, idx) =>
                  item === null ? (
                    <hr key={`sep-${idx}`} className="my-2 text-muted opacity-25" />
                  ) : (
                    <NavLink
                      key={item.label}
                      to={item.to}
                      end={item.end}
                      onClick={closeMenu}
                      className={({ isActive }) =>
                        `d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-decoration-none ${
                          isActive ? 'bg-light text-dark fw-semibold' : 'text-secondary'
                        }`
                      }
                      style={{ fontSize: '1.05rem' }}
                    >
                      {({ isActive }) => (
                        <>
                          <i
                            className={`bi ${item.icon} ${
                              isActive ? 'text-dark' : 'text-secondary'
                            }`}
                            style={{ width: '22px', textAlign: 'center' }}
                          ></i>
                          <span>{item.label}</span>
                        </>
                      )}
                    </NavLink>
                  )
                )}
              </div>
            </div>
          </div>
          <div className="offcanvas-backdrop fade show" onClick={closeMenu}></div>
        </>
      )}

      <div className="container mt-3" style={{ maxWidth: '600px' }}>
        <Outlet />
      </div>
    </div>
  );
}
