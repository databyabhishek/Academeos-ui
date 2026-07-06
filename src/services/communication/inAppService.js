import { supabase } from '../../lib/supabase';

export const inAppService = {
  // Create an in-app notification (stored in notification_logs with channel='in_app')
  send: async (recipientId, type, subject, content, metadata = {}) => {
    const { data, error } = await supabase
      .from('notification_logs')
      .insert([{
        recipient_id: recipientId,
        channel: 'in_app',
        type,
        subject,
        content,
        status: 'sent',
        metadata,
        sent_at: new Date().toISOString(),
      }])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // Mark as read
  markAsRead: async (notificationId) => {
    const { error } = await supabase
      .from('notification_logs')
      .update({ read_at: new Date().toISOString(), status: 'read' })
      .eq('id', notificationId);
    if (error) throw error;
    return { success: true };
  },

  // Get unread count for a user
  getUnreadCount: async (userId) => {
    const { count, error } = await supabase
      .from('notification_logs')
      .select('*', { count: 'exact', head: true })
      .eq('recipient_id', userId)
      .eq('channel', 'in_app')
      .is('read_at', null);
    if (error) throw error;
    return count || 0;
  },
};