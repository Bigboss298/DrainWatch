import { axiosInstance } from './axiosInstance';
import type { RecoveryOpportunity, RecoveredMaterialInput } from '../types/api';

export const opportunityApi = {
  list: async () => (await axiosInstance.get<RecoveryOpportunity[]>('/opportunities/')).data,
  mine: async () => (await axiosInstance.get<RecoveryOpportunity[]>('/opportunities/mine')).data,
  accept: async (id: number) => (await axiosInstance.post(`/opportunities/${id}/accept`)).data,
  assign: async (id: number, agencyId: number) =>
    (
      await axiosInstance.post(`/opportunities/${id}/assign`, null, {
        params: { agencyId },
      })
    ).data,
  start: async (id: number) => (await axiosInstance.post(`/opportunities/${id}/start`)).data,
  submit: async (
    id: number,
    input: {
      completionNotes: string;
      beforePhotos: string[];
      afterPhotos: string[];
      materials: RecoveredMaterialInput[];
    },
  ) => (await axiosInstance.post(`/opportunities/${id}/submit`, input)).data,
  verify: async (id: number) => (await axiosInstance.post(`/opportunities/${id}/verify`)).data,
};
