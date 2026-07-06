import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { subscriptionsService } from '../../services/billing/subscriptionsService';
import { useAuthStore } from '../../store/authStore';

const useTenantId = () => {
  const profile = useAuthStore((state) => state.profile);
  return profile?.tenant_id;
};

const useIsSuperAdmin = () => {
  const profile = useAuthStore((state) => state.profile);
  return profile?.role === 'super_admin';
};

export const useSubscription = () => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['subscription', tenantId],
    queryFn: () => subscriptionsService.getSubscriptionByTenant(tenantId),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export const useAllSubscriptions = (filters = {}, pagination = {}) => {
  const isSuperAdmin = useIsSuperAdmin();
  return useQuery({
    queryKey: ['allSubscriptions', filters, pagination],
    queryFn: () => subscriptionsService.getAllSubscriptions(filters, pagination),
    enabled: isSuperAdmin,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    keepPreviousData: true,
  });
};

export const useAssignPlan = () => {
  const queryClient = useQueryClient();
  const isSuperAdmin = useIsSuperAdmin();
  return useMutation({
    mutationFn: ({ tenantId, planId, options }) => {
      if (!isSuperAdmin) throw new Error('Unauthorized');
      return subscriptionsService.assignPlanToTenant(tenantId, planId, options);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allSubscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['subscription'] });
    },
  });
};

export const useChangePlan = () => {
  const queryClient = useQueryClient();
  const isSuperAdmin = useIsSuperAdmin();
  return useMutation({
    mutationFn: ({ tenantId, newPlanId, options }) => {
      if (!isSuperAdmin) throw new Error('Unauthorized');
      return subscriptionsService.changePlan(tenantId, newPlanId, options);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allSubscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['subscription'] });
    },
  });
};

export const useCancelSubscription = () => {
  const queryClient = useQueryClient();
  const isSuperAdmin = useIsSuperAdmin();
  return useMutation({
    mutationFn: (tenantId) => {
      if (!isSuperAdmin) throw new Error('Unauthorized');
      return subscriptionsService.cancelSubscription(tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allSubscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['subscription'] });
    },
  });
};

export const usePauseSubscription = () => {
  const queryClient = useQueryClient();
  const isSuperAdmin = useIsSuperAdmin();
  return useMutation({
    mutationFn: (tenantId) => {
      if (!isSuperAdmin) throw new Error('Unauthorized');
      return subscriptionsService.pauseSubscription(tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allSubscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['subscription'] });
    },
  });
};

export const useResumeSubscription = () => {
  const queryClient = useQueryClient();
  const isSuperAdmin = useIsSuperAdmin();
  return useMutation({
    mutationFn: (tenantId) => {
      if (!isSuperAdmin) throw new Error('Unauthorized');
      return subscriptionsService.resumeSubscription(tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allSubscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['subscription'] });
    },
  });
};

export const useExtendTrial = () => {
  const queryClient = useQueryClient();
  const isSuperAdmin = useIsSuperAdmin();
  return useMutation({
    mutationFn: ({ tenantId, extraDays }) => {
      if (!isSuperAdmin) throw new Error('Unauthorized');
      return subscriptionsService.extendTrial(tenantId, extraDays);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allSubscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['subscription'] });
    },
  });
};

export const useExpiringSubscriptions = (days = 7) => {
  const isSuperAdmin = useIsSuperAdmin();
  return useQuery({
    queryKey: ['expiringSubscriptions', days],
    queryFn: () => subscriptionsService.getExpiringSubscriptions(days),
    enabled: isSuperAdmin,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};