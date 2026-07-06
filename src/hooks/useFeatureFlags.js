import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { featureFlagService } from '../services/featureFlagService';
import { useAuthStore } from '../store/authStore';

export const useGlobalFlags = () => {
  return useQuery({
    queryKey: ['globalFlags'],
    queryFn: featureFlagService.getGlobalFlags,
    staleTime: 10 * 60 * 1000,
  });
};

export const useTenantOverrides = () => {
  const profile = useAuthStore((state) => state.profile);
  const tenantId = profile?.tenant_id;
  return useQuery({
    queryKey: ['tenantOverrides', tenantId],
    queryFn: () => featureFlagService.getTenantOverrides(tenantId),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useEffectiveFlag = (featureKey) => {
  const profile = useAuthStore((state) => state.profile);
  const tenantId = profile?.tenant_id;
  return useQuery({
    queryKey: ['effectiveFlag', tenantId, featureKey],
    queryFn: () => featureFlagService.getEffectiveFlag(tenantId, featureKey),
    enabled: !!tenantId && !!featureKey,
    staleTime: 5 * 60 * 1000,
  });
};

export const useEffectiveFlagsForTenant = () => {
  const profile = useAuthStore((state) => state.profile);
  const tenantId = profile?.tenant_id;
  return useQuery({
    queryKey: ['effectiveFlags', tenantId],
    queryFn: () => featureFlagService.getEffectiveFlagsForTenant(tenantId),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useUpdateGlobalFlag = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ flagId, updates }) => featureFlagService.updateGlobalFlag(flagId, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['globalFlags'] });
    },
  });
};

export const useSetTenantOverride = () => {
  const queryClient = useQueryClient();
  const profile = useAuthStore((state) => state.profile);
  const tenantId = profile?.tenant_id;
  return useMutation({
    mutationFn: ({ flagId, enabled }) => featureFlagService.setTenantOverride(tenantId, flagId, enabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenantOverrides'] });
    },
  });
};