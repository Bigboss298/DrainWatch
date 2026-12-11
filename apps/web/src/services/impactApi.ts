import { axiosInstance } from './axiosInstance';
import type { ImpactSummary } from '../types/api';

export const impactApi = {
  summary: async () => (await axiosInstance.get<ImpactSummary>('/impact')).data,
};
