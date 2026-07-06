import { supabase } from '../../lib/supabase';
import { notificationService } from './notificationService';

export const announcementService = {
  // Get announcements (with filters)
  getAnnouncements: async (tenantId, filters = {}) => {
    let query = supabase
      .from('announcements')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false });

    if (filters.is_published !== undefined) query = query.eq('is_published', filters.is_published);
    if (filters.priority) query = query.eq('priority', filters.priority);
    if (filters.type) query = query.eq('announcement_type', filters.type);
    if (filters.search) query = query.or(`title.ilike.%${filters.search}%,content.ilike.%${filters.search}%`);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  getAnnouncement: async (id, tenantId) => {
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .single();
    if (error) throw error;
    return data;
  },

  createAnnouncement: async (data) => {
    const { data: result, error } = await supabase
      .from('announcements')
      .insert([data])
      .select()
      .single();
    if (error) throw error;

    // If published immediately, trigger notifications to recipients
    if (data.is_published && !data.scheduled_at) {
      // Send notifications to all users in the tenant (based on target_audience)
      await announcementService._notifyRecipients(result);
    }
    return result;
  },

  updateAnnouncement: async (id, updates, tenantId) => {
    const { data, error } = await supabase
      .from('announcements')
      .update(updates)
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();
    if (error) throw error;

    // If status changed to published and scheduled_at is null, notify
    if (updates.is_published && !data.scheduled_at) {
      await announcementService._notifyRecipients(data);
    }
    return data;
  },

  deleteAnnouncement: async (id, tenantId) => {
    const { error } = await supabase
      .from('announcements')
      .delete()
      .eq('id', id)
      .eq('tenant_id', tenantId);
    if (error) throw error;
    return { success: true };
  },

  // Publish (set is_published = true, sent notifications)
  publishAnnouncement: async (id, tenantId) => {
    const { data, error } = await supabase
      .from('announcements')
      .update({ is_published: true, published_at: new Date().toISOString() })
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();
    if (error) throw error;
    await announcementService._notifyRecipients(data);
    return data;
  },

  // Internal: Send notifications to recipients based on target_audience
  _notifyRecipients: async (announcement) => {
    // Fetch users based on target_audience
    const { data: profiles, error } = await supabase
      .from('profiles')
      .select('id')
      .eq('tenant_id', announcement.tenant_id)
      .eq('role', announcement.target_audience === 'All' ? undefined : announcement.target_audience);
    if (error) return;

    // For each user, send an in-app notification
    for (const profile of profiles) {
      await notificationService.send({
        recipientId: profile.id,
        type: 'announcement',
        subject: announcement.title,
        content: announcement.content,
        channels: ['in_app'],
        metadata: { announcement_id: announcement.id },
      });
    }
  },
};