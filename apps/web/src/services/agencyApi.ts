import { axiosInstance } from './axiosInstance';
import type { Agency } from '../types/api';

export const agencyApi = {
  mine: async () => (await axiosInstance.get<Agency>('/agencies/mine')).data,
  list: async () => (await axiosInstance.get<Agency[]>('/agencies/')).data,
  updateStatus: async (id: number, status: 'Approved' | 'Rejected' | 'Suspended') =>
    (
      await axiosInstance.patch(`/agencies/${id}/status`, null, {
        params: { status },
      })
    ).data,
};
