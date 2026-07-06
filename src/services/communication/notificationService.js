import { supabase } from '../../lib/supabase';
import { emailService } from './emailService';
import { whatsappService } from './whatsappService';
import { inAppService } from './inAppService';

export const notificationService = {
  // Send a notification through one or more channels
  send: async ({ recipientId, type, subject, content, channels = ['in_app'], metadata = {} }) => {
    // Get user preferences to check channel opt-out
    const { data: prefs, error } = await supabase
      .from('notification_preferences')
      .select('channel, enabled')
      .eq('user_id', recipientId);
    if (error) throw error;

    const prefMap = {};
    prefs.forEach(p => prefMap[p.channel] = p.enabled);

    const results = [];

    for (const channel of channels) {
      // Skip if user disabled this channel
      if (prefMap[channel] === false) continue;

      try {
        let result;
        switch (channel) {
          case 'in_app':
            result = await inAppService.send(recipientId, type, subject, content, metadata);
            break;
          case 'email':
            result = await emailService.send(recipientId, subject, content);
            break;
          case 'whatsapp':
            result = await whatsappService.send(recipientId, content);
            break;
          // Add future channels here
          default:
            continue;
        }
        // Log success (already logged in individual services)
        results.push({ channel, success: true });
      } catch (err) {
        results.push({ channel, success: false, error: err.message });
      }
    }

    return results;
  },

  // Schedule a notification
  schedule: async ({ recipientId, type, subject, content, channels, scheduledAt, metadata }) => {
    const { data, error } = await supabase
      .from('notification_logs')
      .insert([{
        recipient_id: recipientId,
        channel: 'scheduled', // placeholder, we'll update when sending
        type,
        subject,
        content,
        status: 'pending',
        scheduled_at: scheduledAt,
        metadata,
      }])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // Get notifications for the current user
  getNotifications: async (userId, filters = {}) => {
    let query = supabase
      .from('notification_logs')
      .select('*')
      .eq('recipient_id', userId)
      .order('created_at', { ascending: false });

    if (filters.type) query = query.eq('type', filters.type);
    if (filters.channel) query = query.eq('channel', filters.channel);
    if (filters.unreadOnly) query = query.is('read_at', null);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  // Mark a notification as read
  markAsRead: async (notificationId) => {
    return inAppService.markAsRead(notificationId);
  },

  // Mark all as read
  markAllAsRead: async (userId) => {
    const { error } = await supabase
      .from('notification_logs')
      .update({ read_at: new Date().toISOString(), status: 'read' })
      .eq('recipient_id', userId)
      .is('read_at', null);
    if (error) throw error;
    return { success: true };
  },

  // Get unread count
  getUnreadCount: async (userId) => {
    return inAppService.getUnreadCount(userId);
  },
};