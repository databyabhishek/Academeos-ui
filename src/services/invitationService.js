import { supabase } from '../lib/supabase';

export const invitationService = {
  // Create invitation (Institute Admin only)
  createInvitation: async (data) => {
    const { email, role, tenant_id, invited_by } = data;
    
    // Generate a secure token
    const token = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const { data: result, error } = await supabase
      .from('invitations')
      .insert([{
        tenant_id,
        email,
        role,
        invited_by,
        token,
        expires_at: expiresAt,
        status: 'pending',
      }])
      .select()
      .single();

    if (error) throw error;
    return result;
  },

  getInvitations: async (tenantId) => {
    const { data, error } = await supabase
      .from('invitations')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  resendInvitation: async (invitationId) => {
    // Update expiry date
    const newExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabase
      .from('invitations')
      .update({ expires_at: newExpiry, updated_at: new Date().toISOString() })
      .eq('id', invitationId)
      .select()
      .single();
    if (error) throw error;
    // Here you would trigger a new email (via Edge Function or email service)
    return data;
  },

  cancelInvitation: async (invitationId) => {
    const { data, error } = await supabase
      .from('invitations')
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('id', invitationId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // In invitationService.js
acceptInvitation: async ({ token, password, fullName, role, tenantId }) => {
  // Call the Edge Function
  const { data, error } = await supabase.functions.invoke('accept-invitation', {
    body: { token, password, fullName, role, tenantId },
  });
  if (error) throw new Error(error.message);
  return data;
},
};