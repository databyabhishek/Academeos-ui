import { useQuery } from '@tanstack/react-query';
import { reportsService } from '../services/reportsService';
import { useAuthStore } from '../store/authStore';

const useTenantId = () => {
  const profile = useAuthStore((state) => state.profile);
  return profile?.tenant_id;
};

export const useStudentReport = (filters) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['reports', 'students', tenantId, filters],
    queryFn: () => reportsService.getStudentReport(tenantId, filters),
    enabled: !!tenantId,
    staleTime: 2 * 60 * 1000,
    keepPreviousData: true,
  });
};

export const useAttendanceReport = (filters) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['reports', 'attendance', tenantId, filters],
    queryFn: () => reportsService.getAttendanceReport(tenantId, filters),
    enabled: !!tenantId,
    staleTime: 2 * 60 * 1000,
    keepPreviousData: true,
  });
};

// Additional hooks for other reports will be added in later steps.