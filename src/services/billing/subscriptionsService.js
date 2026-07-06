import { supabase } from '../../lib/supabase';

export const subscriptionsService = {
  // ---------- Get subscription for a tenant ----------
  getSubscriptionByTenant: async (tenantId) => {
    const { data, error } = await supabase
      .from('tenant_subscriptions')
      .select(`
        *,
        plan:plan_id (*)
      `)
      .eq('tenant_id', tenantId)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  // ---------- Assign a plan to a tenant ----------
  assignPlanToTenant: async (tenantId, planId, options = {}) => {
    const { trialDays = 0, startDate = new Date().toISOString().split('T')[0] } = options;
    const expiryDate = new Date(startDate);
    expiryDate.setDate(expiryDate.getDate() + trialDays);

    const { data, error } = await supabase
      .from('tenant_subscriptions')
      .upsert({
        tenant_id: tenantId,
        plan_id: planId,
        status: trialDays > 0 ? 'trial' : 'active',
        start_date: startDate,
        expiry_date: trialDays > 0 ? expiryDate.toISOString().split('T')[0] : null,
        trial_end_date: trialDays > 0 ? expiryDate.toISOString().split('T')[0] : null,
        auto_renewal: false,
        payment_status: 'pending',
      }, { onConflict: 'tenant_id' })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // ---------- Change plan ----------
  changePlan: async (tenantId, newPlanId, options = {}) => {
    const { effectiveDate = new Date().toISOString().split('T')[0] } = options;
    // Update the subscription with the new plan
    const { data, error } = await supabase
      .from('tenant_subscriptions')
      .update({
        plan_id: newPlanId,
        updated_at: new Date().toISOString(),
        start_date: effectiveDate,
        // Reset expiry if needed – we'll keep it null and let the system compute later
      })
      .eq('tenant_id', tenantId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // ---------- Cancel subscription ----------
  cancelSubscription: async (tenantId) => {
    const { data, error } = await supabase
      .from('tenant_subscriptions')
      .update({
        status: 'cancelled',
        updated_at: new Date().toISOString(),
        auto_renewal: false,
      })
      .eq('tenant_id', tenantId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // ---------- Pause subscription ----------
  pauseSubscription: async (tenantId) => {
    const { data, error } = await supabase
      .from('tenant_subscriptions')
      .update({
        status: 'suspended',
        updated_at: new Date().toISOString(),
      })
      .eq('tenant_id', tenantId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // ---------- Resume subscription ----------
  resumeSubscription: async (tenantId) => {
    const { data, error } = await supabase
      .from('tenant_subscriptions')
      .update({
        status: 'active',
        updated_at: new Date().toISOString(),
      })
      .eq('tenant_id', tenantId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // ---------- Extend trial ----------
  extendTrial: async (tenantId, extraDays) => {
    // Get current subscription
    const sub = await subscriptionsService.getSubscriptionByTenant(tenantId);
    const currentTrialEnd = sub.trial_end_date ? new Date(sub.trial_end_date) : new Date();
    currentTrialEnd.setDate(currentTrialEnd.getDate() + extraDays);
    const { data, error } = await supabase
      .from('tenant_subscriptions')
      .update({
        trial_end_date: currentTrialEnd.toISOString().split('T')[0],
        updated_at: new Date().toISOString(),
        status: 'trial',
      })
      .eq('tenant_id', tenantId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // ---------- Get expiring subscriptions ----------
  getExpiringSubscriptions: async (days = 7) => {
    const today = new Date().toISOString().split('T')[0];
    const future = new Date();
    future.setDate(future.getDate() + days);
    const futureStr = future.toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('tenant_subscriptions')
      .select(`
        *,
        tenant:tenant_id (id, name, owner_name, owner_email)
      `)
      .eq('status', 'active')
      .lte('expiry_date', futureStr)
      .gte('expiry_date', today);
    if (error) throw error;
    return data;
  },

  // ---------- Get all subscriptions (Super Admin) ----------
  getAllSubscriptions: async (filters = {}, pagination = {}) => {
    const { status, planId, search, limit = 20, offset = 0 } = filters;
    let query = supabase
      .from('tenant_subscriptions')
      .select(`
        *,
        tenant:tenant_id (id, name, subdomain, status),
        plan:plan_id (id, name, monthly_price)
      `, { count: 'exact' })
      .order('created_at', { ascending: false });

    if (status) query = query.eq('status', status);
    if (planId) query = query.eq('plan_id', planId);
    if (search) {
      // Search in tenant name or plan name
      query = query.or(`tenant.name.ilike.%${search}%,plan.name.ilike.%${search}%`);
    }

    const { data, error, count } = await query.range(offset, offset + limit - 1);
    if (error) throw error;
    return { data, count };
  },
};