import { supabase } from '../../lib/supabase';

export const usageService = {
  // ---------- Get usage for a tenant ----------
  getUsageByTenant: async (tenantId) => {
    const { data, error } = await supabase
      .from('usage_tracking')
      .select('*')
      .eq('tenant_id', tenantId);
    if (error) throw error;
    return data;
  },

  // ---------- Update a specific metric ----------
  updateUsage: async (tenantId, metric, value) => {
    const { data, error } = await supabase
      .from('usage_tracking')
      .upsert({
        tenant_id: tenantId,
        metric,
        current_value: value,
        last_updated: new Date().toISOString(),
      }, { onConflict: 'tenant_id,metric' })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // ---------- Increment usage (e.g., +1 student) ----------
  incrementUsage: async (tenantId, metric, increment = 1) => {
    // First get current value
    const { data: existing, error: getError } = await supabase
      .from('usage_tracking')
      .select('current_value')
      .eq('tenant_id', tenantId)
      .eq('metric', metric)
      .maybeSingle();
    if (getError) throw getError;

    const newValue = (existing?.current_value || 0) + increment;
    return usageService.updateUsage(tenantId, metric, newValue);
  },

  // ---------- Get usage summary (percentage of limit) ----------
  getUsageSummary: async (tenantId) => {
    const usage = await usageService.getUsageByTenant(tenantId);
    // Also fetch the plan limits
    const { data: sub } = await supabase
      .from('tenant_subscriptions')
      .select('plan:plan_id (limits)')
      .eq('tenant_id', tenantId)
      .maybeSingle();
    const planLimits = sub?.plan?.limits || {};

    const summary = {};
    usage.forEach(item => {
      const metric = item.metric;
      const current = item.current_value || 0;
      const limit = planLimits[metric] || 0;
      summary[metric] = {
        current,
        limit,
        percentage: limit > 0 ? Math.min(100, Math.round((current / limit) * 100)) : 0,
      };
    });
    return summary;
  },

  // ---------- Initialize usage for a new tenant ----------
  initializeUsage: async (tenantId) => {
    const metrics = ['students', 'teachers', 'parents', 'staff', 'branches', 'storage_gb', 'api_requests', 'sms_credits', 'email_credits'];
    const records = metrics.map(metric => ({
      tenant_id: tenantId,
      metric,
      current_value: 0,
      limit_value: 0, // will be set when plan is assigned
    }));
    const { error } = await supabase
      .from('usage_tracking')
      .insert(records);
    if (error) throw error;
    return { success: true };
  },
};