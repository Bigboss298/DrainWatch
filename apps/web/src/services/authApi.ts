import { axiosInstance } from './axiosInstance';
import type { AuthResult } from '../types/api';

export interface LoginInput {
  email: string;
  password: string;
}
export interface ResidentRegistration {
  name: string;
  email: string;
  password: string;
}
export interface AgencyRegistration extends ResidentRegistration {
  organisationName: string;
  registrationNumber?: string;
  contactPerson: string;
  phone: string;
  address: string;
  materials: string;
}
export const authApi = {
  login: async (input: LoginInput) =>
    (await axiosInstance.post<AuthResult>('/auth/sign-in/email', input)).data,
  registerResident: async (input: ResidentRegistration) =>
    (await axiosInstance.post('/auth/sign-up/email', input)).data,
  registerAgency: async (input: AgencyRegistration) =>
    (await axiosInstance.post('/agencies/register', input)).data,
};
