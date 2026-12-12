import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { userService } from '../../services/userService';
import { useFilteredList } from '../../hooks/useFilteredList';
import { SortableHeader } from '../../components/SortableHeader';
import { Pagination } from '../../components/Pagination';
import { ALL_ROLES, ROLE_LABELS, type Role, type UserResponse } from '../../types/user';

export function UsersListPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    currentPage,
    appliedSearch,
    appliedFilter: appliedRole,
    appliedSort,
    appliedOrder,
    searchInput,
    setSearchInput,
    updateUrlParams,
    handleSearchSubmit,
    handleFilterChange: handleRoleChange,
    handleSort,
    handleReset,
  } = useFilteredList('role', 'username', 'ASC');

  const [users, setUsers] = useState<UserResponse[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const fetchUsers = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await userService.getAll(
          currentPage,
          10,
          appliedSort,
          appliedOrder,
          appliedSearch,
          appliedRole as Role
        );
        if (isCancelled) return;

        if (data.content.length === 0 && currentPage > 1 && data.page.totalPages > 0) {
          updateUrlParams(data.page.totalPages, appliedSearch, appliedRole);
          return;
        }

        setUsers(data.content);
        setTotalPages(data.page.totalPages);
      } catch {
        if (!isCancelled) {
          setError('Не удалось загрузить список пользователей');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    void fetchUsers();

    return () => {
      isCancelled = true;
    };
  }, [currentPage, appliedSearch, appliedRole, appliedSort, appliedOrder, updateUrlParams]);

  const currentQueryString = location.search;
  const hasActiveFilters = Boolean(appliedSearch || appliedRole);

  return (
    <div className="container py-3">
      <div className="card card-custom p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 mb-3 border-bottom">
          <h1 className="h4 mb-0 fw-bold d-flex align-items-center gap-2">
            <i className="bi bi-people text-success fs-5"></i>
            <span>Пользователи</span>
          </h1>

          <Link
            to={`/users/create${currentQueryString}`}
            className="btn btn-success d-inline-flex align-items-center gap-2 px-3"
          >
            <i className="bi bi-plus-circle"></i>
            <span>Добавить пользователя</span>
          </Link>
        </div>

        {error && <div className="alert alert-danger mb-3">{error}</div>}

        <div className="row g-2 mb-4 align-items-stretch">
          <div className="col-12 col-md-4 col-lg-3">
            <select
              aria-label="Фильтр по роли"
              className="form-select h-100"
              value={appliedRole}
              onChange={(e) => handleRoleChange(e.target.value)}
              disabled={loading}
            >
              <option value="">Все роли</option>
              {ALL_ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md">
            <form onSubmit={handleSearchSubmit} className="d-flex gap-2 h-100">
              <div className="input-group">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="form-control"
                  placeholder="Поиск по логину, имени или фамилии..."
                  aria-label="Поиск пользователей"
                />
                <button
                  type="submit"
                  className="btn btn-light border text-secondary px-3"
                  title="Найти"
                  disabled={loading}
                >
                  <i className="bi bi-search"></i>
                </button>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="btn btn-light border text-secondary text-nowrap d-inline-flex align-items-center gap-2 px-3"
                  disabled={loading}
                >
                  <i className="bi bi-arrow-counterclockwise"></i>
                  <span>Сбросить фильтры</span>
                </button>
              )}
            </form>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-3">
            <thead className="table-light">
              <tr>
                <SortableHeader
                  label="Логин"
                  field="username"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '22%' }}
                />
                <SortableHeader
                  label="Имя"
                  field="firstName"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '22%' }}
                />
                <SortableHeader
                  label="Фамилия"
                  field="lastName"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '24%' }}
                />
                <SortableHeader
                  label="Роль"
                  field="role"
                  currentSort={appliedSort}
                  currentOrder={appliedOrder}
                  onSort={handleSort}
                  style={{ width: '28%' }}
                />
                <th style={{ width: '4%' }}></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, idx) => (
                  <tr key={idx} className="placeholder-glow">
                    <td>
                      <span className="placeholder col-8 rounded"></span>
                    </td>
                    <td>
                      <span className="placeholder col-7 rounded"></span>
                    </td>
                    <td>
                      <span className="placeholder col-8 rounded"></span>
                    </td>
                    <td className="text-center">
                      <span className="placeholder col-7 rounded"></span>
                    </td>
                    <td></td>
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-5 text-muted">
                    <i className="bi bi-inbox fs-2 d-block mb-2"></i>
                    Пользователи не найдены
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => navigate(`/users/edit/${u.id}${currentQueryString}`)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="fw-bold text-dark">{u.username}</td>
                    <td className="text-dark">{u.firstName || '—'}</td>
                    <td className="text-dark">{u.lastName || '—'}</td>
                    <td className="text-dark">{ROLE_LABELS[u.role] ?? u.role}</td>
                    <td className="text-end text-muted">
                      <i className="bi bi-chevron-right small"></i>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => updateUrlParams(page, appliedSearch, appliedRole)}
          disabled={loading}
        />
      </div>
    </div>
  );
}
