import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { announcementService } from '../services/communication/announcementService';
import { useAuthStore } from '../store/authStore';

const useTenantId = () => {
  const profile = useAuthStore((state) => state.profile);
  return profile?.tenant_id;
};

export const useAnnouncements = (filters = {}) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['announcements', tenantId, filters],
    queryFn: () => announcementService.getAnnouncements(tenantId, filters),
    enabled: !!tenantId,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
};

export const useAnnouncement = (id) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['announcement', id],
    queryFn: () => announcementService.getAnnouncement(id, tenantId),
    enabled: !!id && !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useCreateAnnouncement = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();
  const profile = useAuthStore((state) => state.profile);
  return useMutation({
    mutationFn: (data) => {
      if (!tenantId) throw new Error('No tenant.');
      return announcementService.createAnnouncement({
        ...data,
        tenant_id: tenantId,
        created_by: profile?.id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
    },
  });
};

export const useUpdateAnnouncement = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();
  return useMutation({
    mutationFn: ({ id, updates }) => announcementService.updateAnnouncement(id, updates, tenantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      queryClient.invalidateQueries({ queryKey: ['announcement'] });
    },
  });
};

export const useDeleteAnnouncement = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();
  return useMutation({
    mutationFn: (id) => announcementService.deleteAnnouncement(id, tenantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
    },
  });
};

export const usePublishAnnouncement = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();
  return useMutation({
    mutationFn: (id) => announcementService.publishAnnouncement(id, tenantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
    },
  });
};