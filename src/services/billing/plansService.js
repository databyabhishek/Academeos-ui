import { supabase } from '../../lib/supabase';

export const plansService = {
  // ---------- CRUD ----------
  getPlans: async (filters = {}) => {
    let query = supabase
      .from('subscription_plans')
      .select('*')
      .order('sort_order', { ascending: true });

    if (filters.is_active !== undefined) {
      query = query.eq('is_active', filters.is_active);
    }
    if (filters.name) {
      query = query.ilike('name', `%${filters.name}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  getActivePlans: async () => {
    const { data, error } = await supabase
      .from('subscription_plans')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    if (error) throw error;
    return data;
  },

  getPlan: async (id) => {
    const { data, error } = await supabase
      .from('subscription_plans')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  createPlan: async (data) => {
    const { data: result, error } = await supabase
      .from('subscription_plans')
      .insert([data])
      .select()
      .single();
    if (error) throw error;
    return result;
  },

  updatePlan: async (id, updates) => {
    const { data, error } = await supabase
      .from('subscription_plans')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  deletePlan: async (id) => {
    // Check if plan is in use
    const { count, error } = await supabase
      .from('tenant_subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('plan_id', id);
    if (error) throw error;
    if (count > 0) {
      throw new Error('Cannot delete plan that is currently assigned to tenants.');
    }
    const { error: deleteError } = await supabase
      .from('subscription_plans')
      .delete()
      .eq('id', id);
    if (deleteError) throw deleteError;
    return { success: true };
  },
};