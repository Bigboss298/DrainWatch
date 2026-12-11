export type UserRole = 'Resident' | 'Agency' | 'Coordinator' | 'Admin';
export type IncidentCategory = 'IllegalDumping' | 'BlockedDrainage' | 'Flooding' | 'Other';
export type IncidentStatus =
  'Submitted' | 'UnderReview' | 'Verified' | 'InProgress' | 'Resolved' | 'Rejected' | 'Closed';
export type RecoveryStatus =
  | 'Draft'
  | 'Published'
  | 'Assigned'
  | 'InProgress'
  | 'AwaitingVerification'
  | 'Completed'
  | 'Cancelled';
export type AgencyStatus = 'Pending' | 'Approved' | 'Rejected' | 'Suspended';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
export interface AuthResult {
  token: string;
  user: SessionUser;
}
export interface Incident {
  id: number;
  title: string;
  description: string;
  category: IncidentCategory;
  severity: string;
  location: string;
  latitude: number;
  longitude: number;
  imageUrl?: string | null;
  status: IncidentStatus;
  createdAtUtc: string;
}
export interface RecoveryOpportunity {
  id: number;
  title: string;
  description: string;
  materials: string;
  priority: string;
  status: RecoveryStatus;
  agencyId?: number | null;
  agencyName?: string | null;
  location: string;
  latitude: number;
  longitude: number;
  imageUrl?: string | null;
}
export interface Agency {
  id: number;
  organisationName: string;
  contactPerson?: string;
  phone?: string;
  address?: string;
  status: AgencyStatus;
  materials: string;
}
export interface MaterialTotal {
  category: string;
  unit: string;
  quantity: number;
}
export interface ImpactSummary {
  totalIncidents: number;
  openIncidents: number;
  verifiedIncidents: number;
  resolvedIncidents: number;
  availableOpportunities: number;
  completedCleanups: number;
  recoveredMaterials: MaterialTotal[];
}
export interface RecoveredMaterialInput {
  category: string;
  quantity: number;
  unit: string;
}
