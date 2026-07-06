import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboardService';
import { useAuthStore } from '../store/authStore';

const useTenantId = () => {
  const profile = useAuthStore((state) => state.profile);
  return profile?.tenant_id;
};

// Helper to get today in YYYY-MM-DD
const today = new Date().toISOString().split('T')[0];

export const useDashboardMetrics = () => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['dashboard', tenantId, 'metrics', today],
    queryFn: () => dashboardService.getMetrics(tenantId, today),
    enabled: !!tenantId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchOnWindowFocus: true,
  });
};

export const useAttendanceTrend = (days = 30) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['dashboard', tenantId, 'trend', days],
    queryFn: () => dashboardService.getAttendanceTrend(tenantId, days),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
  });
};

export const useRecentActivity = (limit = 5) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['dashboard', tenantId, 'recent', limit],
    queryFn: () => dashboardService.getRecentActivity(tenantId, limit),
    enabled: !!tenantId,
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: true,
  });
};