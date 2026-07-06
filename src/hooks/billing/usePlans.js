import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { plansService } from '../../services/billing/plansService';
import { useAuthStore } from '../../store/authStore';

// Helper: check super admin
const useIsSuperAdmin = () => {
  const profile = useAuthStore((state) => state.profile);
  return profile?.role === 'super_admin';
};

export const usePlans = (filters = {}) => {
  return useQuery({
    queryKey: ['plans', filters],
    queryFn: () => plansService.getPlans(filters),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export const useActivePlans = () => {
  return useQuery({
    queryKey: ['plans', 'active'],
    queryFn: plansService.getActivePlans,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export const usePlan = (id) => {
  return useQuery({
    queryKey: ['plan', id],
    queryFn: () => plansService.getPlan(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export const useCreatePlan = () => {
  const queryClient = useQueryClient();
  const isSuperAdmin = useIsSuperAdmin();
  return useMutation({
    mutationFn: (data) => {
      if (!isSuperAdmin) throw new Error('Unauthorized');
      return plansService.createPlan(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
    },
  });
};

export const useUpdatePlan = () => {
  const queryClient = useQueryClient();
  const isSuperAdmin = useIsSuperAdmin();
  return useMutation({
    mutationFn: ({ id, updates }) => {
      if (!isSuperAdmin) throw new Error('Unauthorized');
      return plansService.updatePlan(id, updates);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
      queryClient.invalidateQueries({ queryKey: ['plan', data.id] });
    },
  });
};

export const useDeletePlan = () => {
  const queryClient = useQueryClient();
  const isSuperAdmin = useIsSuperAdmin();
  return useMutation({
    mutationFn: (id) => {
      if (!isSuperAdmin) throw new Error('Unauthorized');
      return plansService.deletePlan(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
    },
  });
};