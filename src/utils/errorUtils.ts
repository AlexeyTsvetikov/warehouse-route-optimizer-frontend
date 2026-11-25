import axios from 'axios';

export function getErrorMessage(err: unknown, fallback = 'Произошла ошибка'): string {
    if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        if (typeof data === 'string' && data.trim()) {
            return data;
        }
        if (data && typeof data === 'object') {
            return data.message || data.error || fallback;
        }
    }
    if (err instanceof Error && err.message) {
        return err.message;
    }
    return fallback;
}