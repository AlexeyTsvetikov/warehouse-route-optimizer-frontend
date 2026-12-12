import { api } from '../api/axiosInstance';
import type { Page } from '../types/common';
import type { LocationRequest, LocationResponse, LocationType } from '../types/location';

export const locationService = {
  getAll: async (
    page = 1,
    perPage = 10,
    sort = 'code',
    order: 'ASC' | 'DESC' = 'ASC',
    search = '',
    type?: LocationType | ''
  ): Promise<Page<LocationResponse>> => {
    const res = await api.get<Page<LocationResponse>>('/locations', {
      params: {
        page,
        perPage,
        sort,
        order,
        search: search.trim() || undefined,
        type: type || undefined,
      },
    });
    return res.data;
  },

  getById: async (id: number): Promise<LocationResponse> => {
    const res = await api.get<LocationResponse>(`/locations/${id}`);
    return res.data;
  },

  create: async (data: LocationRequest): Promise<LocationResponse> => {
    const res = await api.post<LocationResponse>('/locations', data);
    return res.data;
  },

  replace: async (id: number, data: LocationRequest): Promise<LocationResponse> => {
    const res = await api.put<LocationResponse>(`/locations/${id}`, data);
    return res.data;
  },

  deactivate: async (id: number): Promise<void> => {
    await api.delete(`/locations/${id}`);
  },

  activate: async (id: number): Promise<LocationResponse> => {
    const res = await api.post<LocationResponse>(`/locations/${id}/activate`);
    return res.data;
  },
};
