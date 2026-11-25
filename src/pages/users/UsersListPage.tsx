import { useEffect, useState, useCallback, type SyntheticEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { userService } from '../../services/userService';
import { Pagination } from '../../components/Pagination';
import { ALL_ROLES, ROLE_LABELS, type Role, type UserResponse } from '../../types/user';

export function UsersListPage() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const currentPage = Number(searchParams.get('page')) || 1;
    const appliedSearch = searchParams.get('search') || '';
    const appliedRole = (searchParams.get('role') as Role) || '';

    const [users, setUsers] = useState<UserResponse[]>([]);
    const [searchInput, setSearchInput] = useState(appliedSearch);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const updateUrlParams = useCallback(
        (page: number, search: string, role: string) => {
            const params: Record<string, string> = {};
            if (page > 1) params.page = String(page);
            if (search.trim()) params.search = search.trim();
            if (role) params.role = role;
            setSearchParams(params);
        },
        [setSearchParams]
    );

    useEffect(() => {
        let isCancelled = false;
        setSearchInput(appliedSearch);

        const fetchUsers = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await userService.getAll(
                    currentPage,
                    10,
                    'username',
                    'ASC',
                    appliedSearch,
                    appliedRole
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
    }, [currentPage, appliedSearch, appliedRole, updateUrlParams]);

    const handleSearchSubmit = (e: SyntheticEvent) => {
        e.preventDefault();
        updateUrlParams(1, searchInput, appliedRole);
    };

    const handleRoleChange = (newRole: string) => {
        updateUrlParams(1, appliedSearch, newRole);
    };

    const handleReset = () => {
        setSearchInput('');
        setSearchParams({});
    };

    const currentQueryString = searchParams.toString() ? `?${searchParams.toString()}` : '';

    return (
        <div className="container">
            <div className="card card-custom p-4">
                <h1 className="text-center mb-4">
                    <i className="bi bi-people me-2"></i> Пользователи
                </h1>

                {error && <div className="alert alert-danger">{error}</div>}

                <div className="row g-2 mb-4 align-items-center">
                    <div className="col-12 col-md-3">
                        <select
                            aria-label="Фильтр по роли"
                            className="form-select"
                            value={appliedRole}
                            onChange={(e) => handleRoleChange(e.target.value)}
                            disabled={loading}
                        >
                            <option value="">Все роли</option>
                            {ALL_ROLES.map((r) => (
                                <option key={r} value={r}>
                                    {ROLE_LABELS[r]} ({r})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="col-12 col-md">
                        <form onSubmit={handleSearchSubmit} className="d-flex gap-2">
                            <input
                                type="text"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                className="form-control"
                                placeholder="Поиск по логину, имени или фамилии..."
                                aria-label="Поиск пользователей"
                            />
                            <button type="submit" className="btn btn-primary" title="Найти" disabled={loading}>
                                <i className="bi bi-search"></i>
                            </button>
                            <button
                                type="button"
                                onClick={handleReset}
                                className="btn btn-outline-secondary"
                                title="Сбросить поиск"
                                disabled={loading}
                            >
                                <i className="bi bi-arrow-repeat"></i>
                            </button>
                        </form>
                    </div>

                    <div className="col-12 col-md-auto">
                        <Link to={`/users/create${currentQueryString}`} className="btn btn-success w-100">
                            <i className="bi bi-plus-lg me-1"></i> Добавить
                        </Link>
                    </div>
                </div>

                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead className="table-light">
                        <tr style={{ backgroundColor: '#e8f5e9' }}>
                            <th>
                                <i className="bi bi-person-badge me-1"></i> Логин
                            </th>
                            <th>
                                <i className="bi bi-person me-1"></i> Имя
                            </th>
                            <th>
                                <i className="bi bi-person me-1"></i> Фамилия
                            </th>
                            <th>
                                <i className="bi bi-shield me-1"></i> Роль
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={4} className="text-center py-4 text-muted">
                                    Загрузка...
                                </td>
                            </tr>
                        ) : users.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="text-center text-muted py-4">
                                    <i className="bi bi-inbox me-1"></i> Пользователи не найдены
                                </td>
                            </tr>
                        ) : (
                            users.map((u) => (
                                <tr
                                    key={u.id}
                                    onClick={() => navigate(`/users/edit/${u.id}${currentQueryString}`)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <td className="fw-bold">{u.username}</td>
                                    <td>{u.firstName || '—'}</td>
                                    <td>{u.lastName || '—'}</td>
                                    <td>{ROLE_LABELS[u.role] ?? u.role}</td>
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
