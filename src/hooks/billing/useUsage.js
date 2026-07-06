import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usageService } from '../../services/billing/usageService';
import { useAuthStore } from '../../store/authStore';

const useTenantId = () => {
  const profile = useAuthStore((state) => state.profile);
  return profile?.tenant_id;
};

export const useUsage = () => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['usage', tenantId],
    queryFn: () => usageService.getUsageByTenant(tenantId),
    enabled: !!tenantId,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
};

export const useUsageSummary = () => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['usageSummary', tenantId],
    queryFn: () => usageService.getUsageSummary(tenantId),
    enabled: !!tenantId,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
};

export const useUpdateUsage = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();
  return useMutation({
    mutationFn: ({ metric, value }) => usageService.updateUsage(tenantId, metric, value),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usage'] });
      queryClient.invalidateQueries({ queryKey: ['usageSummary'] });
    },
  });
};

export const useIncrementUsage = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();
  return useMutation({
    mutationFn: ({ metric, increment = 1 }) => usageService.incrementUsage(tenantId, metric, increment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usage'] });
      queryClient.invalidateQueries({ queryKey: ['usageSummary'] });
    },
  });
};