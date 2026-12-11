import { create } from 'zustand';

interface WorkspaceFilters {
  query: string;
  status: string;
  category: string;
}
interface UIState {
  mobileNavOpen: boolean;
  incidentFilters: WorkspaceFilters;
  setMobileNavOpen: (open: boolean) => void;
  setIncidentFilters: (filters: Partial<WorkspaceFilters>) => void;
  resetIncidentFilters: () => void;
}
const emptyFilters: WorkspaceFilters = {
  query: '',
  status: 'All',
  category: 'All',
};

export const useUIStore = create<UIState>((set) => ({
  mobileNavOpen: false,
  incidentFilters: emptyFilters,
  setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
  setIncidentFilters: (filters) =>
    set((state) => ({
      incidentFilters: { ...state.incidentFilters, ...filters },
    })),
  resetIncidentFilters: () => set({ incidentFilters: emptyFilters }),
}));
