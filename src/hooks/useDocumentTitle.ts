import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ROUTE_TITLES: { prefix: string; title: string }[] = [
  { prefix: '/login', title: 'Вход — Логистика' },
  { prefix: '/change-password', title: 'Смена пароля — Логистика' },

  { prefix: '/tsd/tasks/route', title: 'Маршрут — Терминал' },
  { prefix: '/tsd/tasks', title: 'Задачи — Терминал' },
  { prefix: '/tsd/products', title: 'Товары — Терминал' },
  { prefix: '/tsd/stocks', title: 'Запасы — Терминал' },
  { prefix: '/tsd/locations', title: 'Локации — Терминал' },
  { prefix: '/tsd/orders', title: 'Заказы — Терминал' },
  { prefix: '/tsd/categories', title: 'Категории — Терминал' },
  { prefix: '/tsd/change-password', title: 'Смена пароля — Терминал' },

  { prefix: '/tasks', title: 'Задачи на складе' },
  { prefix: '/orders', title: 'Заказы' },
  { prefix: '/stocks', title: 'Запасы' },
  { prefix: '/products', title: 'Товары' },
  { prefix: '/categories', title: 'Категории' },
  { prefix: '/locations', title: 'Локации' },
  { prefix: '/users', title: 'Пользователи' },
];

export function useDocumentTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    const matched = ROUTE_TITLES.find((route) => pathname.startsWith(route.prefix));
    document.title = matched ? matched.title : 'Логистика — Система складского учёта';
  }, [pathname]);
}
