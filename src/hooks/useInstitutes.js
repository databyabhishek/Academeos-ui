import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { instituteService } from '../services/instituteService';
import { useAuthStore } from '../store/authStore';

export const useInstitutes = (filters = {}, pagination = {}) => {
  return useQuery({
    queryKey: ['institutes', filters, pagination],
    queryFn: () => instituteService.getInstitutes(filters, pagination),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    keepPreviousData: true,
  });
};

export const useInstitute = (id) => {
  return useQuery({
    queryKey: ['institute', id],
    queryFn: () => instituteService.getInstitute(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export const useInstituteStats = (id) => {
  return useQuery({
    queryKey: ['instituteStats', id],
    queryFn: () => instituteService.getInstituteStats(id),
    enabled: !!id,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
};

export const useCreateInstitute = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: instituteService.createInstitute,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['institutes'] });
    },
  });
};

export const useUpdateInstitute = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }) => instituteService.updateInstitute(id, updates),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['institutes'] });
      queryClient.invalidateQueries({ queryKey: ['institute', data.id] });
    },
  });
};

export const useDeleteInstitute = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: instituteService.deleteInstitute,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['institutes'] });
    },
  });
};

export const useSuspendInstitute = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: instituteService.suspendInstitute,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['institutes'] });
      queryClient.invalidateQueries({ queryKey: ['institute', data.id] });
    },
  });
};

export const useActivateInstitute = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: instituteService.activateInstitute,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['institutes'] });
      queryClient.invalidateQueries({ queryKey: ['institute', data.id] });
    },
  });
};

export const useResetTrial = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, days }) => instituteService.resetTrial(id, days),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['institutes'] });
      queryClient.invalidateQueries({ queryKey: ['institute', data.id] });
    },
  });
};

export const useChangePlan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, plan, expiryDate }) => instituteService.changePlan(id, plan, expiryDate),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['institutes'] });
      queryClient.invalidateQueries({ queryKey: ['institute', data.id] });
    },
  });
};

export const useResetOwnerPassword = () => {
  return useMutation({
    mutationFn: instituteService.resetOwnerPassword,
  });
};

// Branches
export const useBranches = (instituteId) => {
  return useQuery({
    queryKey: ['branches', instituteId],
    queryFn: () => instituteService.getBranches(instituteId),
    enabled: !!instituteId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useCreateBranch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: instituteService.createBranch,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['branches', data.institute_id] });
    },
  });
};

export const useUpdateBranch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }) => instituteService.updateBranch(id, updates),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['branches'] });
    },
  });
};

export const useDeleteBranch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: instituteService.deleteBranch,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['branches'] });
    },
  });
};

// Users
export const useInstituteUsers = (instituteId, role = null) => {
  return useQuery({
    queryKey: ['instituteUsers', instituteId, role],
    queryFn: () => instituteService.getInstituteUsers(instituteId, role),
    enabled: !!instituteId,
    staleTime: 5 * 60 * 1000,
  });
};

// Feature Overrides
export const useFeatureOverrides = (instituteId) => {
  return useQuery({
    queryKey: ['featureOverrides', instituteId],
    queryFn: () => instituteService.getFeatureOverrides(instituteId),
    enabled: !!instituteId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useSetFeatureOverride = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ instituteId, flagId, enabled }) => instituteService.setFeatureOverride(instituteId, flagId, enabled),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['featureOverrides', data.tenant_id] });
    },
  });
};

// Audit Logs
export const useAuditLogs = (instituteId, limit = 20) => {
  return useQuery({
    queryKey: ['auditLogs', instituteId, limit],
    queryFn: () => instituteService.getAuditLogs(instituteId, limit),
    enabled: !!instituteId,
    staleTime: 2 * 60 * 1000,
  });
};