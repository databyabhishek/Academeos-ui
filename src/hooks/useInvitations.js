import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { invitationService } from '../services/invitationService';
import { useAuthStore } from '../store/authStore';

const useTenantId = () => {
  const profile = useAuthStore((state) => state.profile);
  return profile?.tenant_id;
};

export const useInvitations = () => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['invitations', tenantId],
    queryFn: () => invitationService.getInvitations(tenantId),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useCreateInvitation = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();
  const profile = useAuthStore((state) => state.profile);

  return useMutation({
    mutationFn: (data) => {
      if (!tenantId) throw new Error('No tenant.');
      return invitationService.createInvitation({
        ...data,
        tenant_id: tenantId,
        invited_by: profile?.id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
    },
  });
};

export const useResendInvitation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: invitationService.resendInvitation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
    },
  });
};

export const useCancelInvitation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: invitationService.cancelInvitation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
    },
  });
};

export const useAcceptInvitation = () => {
  return useMutation({
    mutationFn: ({ token, password }) => invitationService.acceptInvitation(token, password),
  });
};