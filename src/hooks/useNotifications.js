import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '../services/communication/notificationService';
import { useAuthStore } from '../store/authStore';

const useUserId = () => {
  const user = useAuthStore((state) => state.user);
  return user?.id;
};

export const useNotifications = (filters = {}) => {
  const userId = useUserId();
  return useQuery({
    queryKey: ['notifications', userId, filters],
    queryFn: () => notificationService.getNotifications(userId, filters),
    enabled: !!userId,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchInterval: 30000, // refetch every 30s for real-time updates
  });
};

export const useUnreadCount = () => {
  const userId = useUserId();
  return useQuery({
    queryKey: ['unreadCount', userId],
    queryFn: () => notificationService.getUnreadCount(userId),
    enabled: !!userId,
    staleTime: 1 * 60 * 1000,
    refetchInterval: 15000,
  });
};

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notificationService.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unreadCount'] });
    },
  });
};

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: () => notificationService.markAllAsRead(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unreadCount'] });
    },
  });
};

export const useSendNotification = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notificationService.send,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unreadCount'] });
    },
  });
};