import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { authService } from './services/authService';
import { canManageCatalog, canManageUsers, hasRole } from './utils/permissions';
import type { AuthUserResponse } from './types/auth';
import { LoginPage } from './pages/auth/LoginPage';
import { Navbar } from './components/Navbar';
import { TsdLayout } from './components/TsdLayout';

// Админка
import { CategoriesListPage } from './pages/categories/CategoriesListPage';
import { CategoryFormPage } from './pages/categories/CategoryFormPage';
import { LocationsListPage } from './pages/locations/LocationsListPage';
import { LocationFormPage } from './pages/locations/LocationFormPage';
import { OrdersListPage } from './pages/orders/OrdersListPage';
import { OrderFormPage } from './pages/orders/OrderFormPage';
import { OrderViewPage } from './pages/orders/OrderViewPage';
import { OrderItemFormPage } from './pages/orders/OrderItemFormPage';
import { ProductsListPage } from './pages/products/ProductsListPage';
import { ProductFormPage } from './pages/products/ProductFormPage';
import { ProductViewPage } from './pages/products/ProductViewPage';
import { StocksListPage } from './pages/stocks/StocksListPage';
import { UsersListPage } from './pages/users/UsersListPage';
import { UserFormPage } from './pages/users/UserFormPage';
import { ChangePasswordPage } from './pages/users/ChangePasswordPage';
import { TasksListPage } from './pages/tasks/TasksListPage';
import { TaskFormPage } from './pages/tasks/TaskFormPage';
import { TaskViewPage } from './pages/tasks/TaskViewPage';

// ТСД
import { TsdTasksListPage } from './pages/tsd/TsdTasksListPage';
import { TsdTaskViewPage } from './pages/tsd/TsdTaskViewPage';
import { TsdRoutePage } from './pages/tsd/TsdRoutePage';
import { TsdProductsListPage } from './pages/tsd/TsdProductsListPage';
import { TsdProductViewPage } from './pages/tsd/TsdProductViewPage';
import { TsdStocksListPage } from './pages/tsd/TsdStocksListPage';
import { TsdCategoriesListPage } from './pages/tsd/TsdCategoriesListPage';
import { TsdLocationsListPage } from './pages/tsd/TsdLocationsListPage';
import { TsdOrdersListPage } from './pages/tsd/TsdOrdersListPage';
import { TsdOrderViewPage } from './pages/tsd/TsdOrderViewPage';
import {setUnauthorizedHandler} from "./api/axiosInstance.ts";

function DesktopLayout({ user, onLogout }: { user: AuthUserResponse; onLogout: () => void }) {
    return (
        <>
            <Navbar user={user} onLogout={onLogout} />
            <Outlet />
        </>
    );
}

function App() {
    const [user, setUser] = useState<AuthUserResponse | null>(null);
    const [checkingAuth, setCheckingAuth] = useState(true);
    const [loggedOut, setLoggedOut] = useState(false);

    useEffect(() => {
        setUnauthorizedHandler(() => {
            setUser(null);
            setLoggedOut(false);
        });

        authService
            .getCurrentUser()
            .then(setUser)
            .catch(() => setUser(null))
            .finally(() => setCheckingAuth(false));

        return () => setUnauthorizedHandler(null);
    }, []);

    const handleLogout = async () => {
        await authService.logout();
        setUser(null);
        setLoggedOut(true);
    };

    if (checkingAuth) {
        return <div className="container mt-5 text-center">Загрузка...</div>;
    }

    if (!user) {
        return <LoginPage onLoginSuccess={setUser} loggedOut={loggedOut} />;
    }

    const canManage = canManageCatalog(user);
    const isAdmin = canManageUsers(user);
    const isTsdWorker = hasRole(user, 'ROLE_PICKER', 'ROLE_DRIVER', 'ROLE_OPERATOR') && !canManage;
    const defaultHome = isTsdWorker ? '/tsd/tasks' : '/tasks';

    return (
        <BrowserRouter>
            <Routes>
                {/* Десктопная панель управления */}
                <Route element={<DesktopLayout user={user} onLogout={handleLogout} />}>
                    {/* Категории */}
                    <Route path="/categories" element={<CategoriesListPage user={user} />} />
                    <Route
                        path="/categories/create"
                        element={canManage ? <CategoryFormPage user={user} /> : <Navigate to="/categories" replace />}
                    />
                    <Route
                        path="/categories/edit/:id"
                        element={canManage ? <CategoryFormPage user={user} /> : <Navigate to="/categories" replace />}
                    />

                    {/* Локации */}
                    <Route path="/locations" element={<LocationsListPage user={user} />} />
                    <Route
                        path="/locations/create"
                        element={canManage ? <LocationFormPage /> : <Navigate to="/locations" replace />}
                    />
                    <Route
                        path="/locations/edit/:id"
                        element={canManage ? <LocationFormPage /> : <Navigate to="/locations" replace />}
                    />

                    {/* Заказы */}
                    <Route path="/orders" element={<OrdersListPage user={user} />} />
                    <Route
                        path="/orders/create"
                        element={canManage ? <OrderFormPage /> : <Navigate to="/orders" replace />}
                    />
                    <Route
                        path="/orders/edit/:orderNumber"
                        element={canManage ? <OrderFormPage /> : <Navigate to="/orders" replace />}
                    />
                    <Route path="/orders/:orderNumber" element={<OrderViewPage user={user} />} />
                    <Route
                        path="/orders/:orderNumber/items/create"
                        element={canManage ? <OrderItemFormPage user={user} /> : <Navigate to="/orders" replace />}
                    />
                    <Route
                        path="/orders/:orderNumber/items/edit/:id"
                        element={canManage ? <OrderItemFormPage user={user} /> : <Navigate to="/orders" replace />}
                    />

                    {/* Товары */}
                    <Route path="/products" element={<ProductsListPage user={user} />} />
                    <Route
                        path="/products/create"
                        element={canManage ? <ProductFormPage user={user} /> : <Navigate to="/products" replace />}
                    />
                    <Route
                        path="/products/edit/:id"
                        element={canManage ? <ProductFormPage user={user} /> : <Navigate to="/products" replace />}
                    />
                    <Route path="/products/:id" element={<ProductViewPage user={user} />} />

                    {/* Запасы */}
                    <Route path="/stocks" element={<StocksListPage />} />

                    {/* Задачи */}
                    <Route path="/tasks" element={<TasksListPage user={user} />} />
                    <Route
                        path="/tasks/create"
                        element={canManage ? <TaskFormPage /> : <Navigate to="/tasks" replace />}
                    />
                    <Route
                        path="/tasks/edit/:id"
                        element={canManage ? <TaskFormPage /> : <Navigate to="/tasks" replace />}
                    />
                    <Route path="/tasks/:id" element={<TaskViewPage user={user} />} />

                    {/* Пользователи */}
                    <Route
                        path="/users"
                        element={isAdmin ? <UsersListPage /> : <Navigate to={defaultHome} replace />}
                    />
                    <Route
                        path="/users/create"
                        element={isAdmin ? <UserFormPage /> : <Navigate to={defaultHome} replace />}
                    />
                    <Route
                        path="/users/edit/:id"
                        element={isAdmin ? <UserFormPage /> : <Navigate to={defaultHome} replace />}
                    />
                    <Route
                        path="/users/change-password/:id"
                        element={isAdmin ? <ChangePasswordPage /> : <Navigate to={defaultHome} replace />}
                    />
                    <Route path="/users/change-password/self" element={<ChangePasswordPage />} />
                </Route>

                {/* Терминал сбора данных (ТСД) */}
                <Route path="/tsd" element={<TsdLayout user={user} onLogout={handleLogout} />}>
                    <Route index element={<Navigate to="/tsd/tasks" replace />} />
                    <Route path="tasks" element={<TsdTasksListPage user={user} />} />
                    <Route path="tasks/route" element={<TsdRoutePage />} />
                    <Route path="tasks/:id" element={<TsdTaskViewPage user={user} />} />
                    <Route path="products" element={<TsdProductsListPage />} />
                    <Route path="products/:id" element={<TsdProductViewPage />} />
                    <Route path="stocks" element={<TsdStocksListPage />} />
                    <Route path="categories" element={<TsdCategoriesListPage />} />
                    <Route path="locations" element={<TsdLocationsListPage />} />
                    <Route path="orders" element={<TsdOrdersListPage />} />
                    <Route path="orders/:orderNumber" element={<TsdOrderViewPage />} />
                    <Route path="change-password" element={<ChangePasswordPage />} />
                </Route>

                <Route path="*" element={<Navigate to={defaultHome} replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
