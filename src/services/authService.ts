import { api } from '../api/axiosInstance';
import type { AuthUserResponse } from '../types/auth';

export const authService = {
    login: async (username: string, password: string, rememberMe = false) => {
        const params = new URLSearchParams();
        params.append('username', username);
        params.append('password', password);
        if (rememberMe) {
            params.append('remember-me', 'true');
        }

        await api.post('/auth/login', params, {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
        });
    },

    logout: async () => {
        await api.post('/auth/logout');
    },

    getCurrentUser: async (): Promise<AuthUserResponse> => {
        const response = await api.get<AuthUserResponse>('/auth/me');
        return response.data;
    },
};