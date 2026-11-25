import axios from 'axios';

export const api = axios.create({
    baseURL: '/api',
});

type UnauthorizedHandler = () => void;

let onUnauthorized: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
    onUnauthorized = handler;
}

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
            const url = error.config?.url ?? '';
            const isAuthCheck = url.includes('/auth/me') || url.includes('/auth/login');
            if (!isAuthCheck && onUnauthorized) {
                onUnauthorized();
            }
        }
        return Promise.reject(error);
    }
);
