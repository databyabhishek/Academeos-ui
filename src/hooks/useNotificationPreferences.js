import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';

const useUserId = () => {
  const user = useAuthStore((state) => state.user);
  return user?.id;
};

const preferenceService = {
  getPreferences: async (userId) => {
    const { data, error } = await supabase
      .from('notification_preferences')
      .select('*')
      .eq('user_id', userId);
    if (error) throw error;
    return data;
  },
  updatePreference: async (userId, channel, enabled) => {
    const { data, error } = await supabase
      .from('notification_preferences')
      .upsert({
        user_id: userId,
        channel,
        enabled,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,channel' })
      .select()
      .single();
    if (error) throw error;
    return data;
  },
  initializeDefaults: async (userId) => {
    const channels = ['email', 'whatsapp', 'in_app'];
    const inserts = channels.map(channel => ({
      user_id: userId,
      channel,
      enabled: true,
    }));
    const { error } = await supabase
      .from('notification_preferences')
      .insert(inserts);
    if (error) throw error;
    return { success: true };
  },
};

export const useNotificationPreferences = () => {
  const userId = useUserId();
  return useQuery({
    queryKey: ['notificationPreferences', userId],
    queryFn: () => preferenceService.getPreferences(userId),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export const useUpdateNotificationPreference = () => {
  const queryClient = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: ({ channel, enabled }) => preferenceService.updatePreference(userId, channel, enabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notificationPreferences'] });
    },
  });
};

export const useInitializePreferences = () => {
  const queryClient = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: () => preferenceService.initializeDefaults(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notificationPreferences'] });
    },
  });
};