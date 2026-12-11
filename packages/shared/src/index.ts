import { z } from 'zod';

export const userRoles = ['RESIDENT', 'AGENCY', 'COORDINATOR', 'ADMIN'] as const;
export const incidentCategories = ['ILLEGAL_DUMPING', 'BLOCKED_DRAINAGE', 'FLOODING', 'OTHER'] as const;
export const incidentStatuses = ['SUBMITTED', 'UNDER_REVIEW', 'VERIFIED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED', 'CLOSED'] as const;
export const createIncidentSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(5000),
  category: z.enum(incidentCategories),
  location: z.string().trim().min(2).max(300),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  imageUrl: z.string().url().nullable().optional(),
});
export type UserRole = (typeof userRoles)[number];

