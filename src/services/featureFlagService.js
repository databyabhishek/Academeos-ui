import { supabase } from '../lib/supabase';

export const featureFlagService = {
  // Get all global flags (for Super Admin)
  getGlobalFlags: async () => {
    const { data, error } = await supabase
      .from('feature_flags')
      .select('*')
      .order('feature_name');
    if (error) throw error;
    return data;
  },

  // Get tenant overrides for current tenant
  getTenantOverrides: async (tenantId) => {
    const { data, error } = await supabase
      .from('tenant_feature_overrides')
      .select(`
        *,
        feature_flag:feature_flag_id (*)
      `)
      .eq('tenant_id', tenantId);
    if (error) throw error;
    return data;
  },

  // Update global flag (Super Admin only)
  updateGlobalFlag: async (flagId, updates) => {
    const { data, error } = await supabase
      .from('feature_flags')
      .update(updates)
      .eq('id', flagId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // Set tenant override (Super Admin only)
  setTenantOverride: async (tenantId, flagId, enabled) => {
    // Upsert
    const { data, error } = await supabase
      .from('tenant_feature_overrides')
      .upsert({
        tenant_id: tenantId,
        feature_flag_id: flagId,
        enabled,
      }, { onConflict: 'tenant_id,feature_flag_id' })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // Get effective flag status (considering global, plan, override)
  getEffectiveFlag: async (tenantId, featureKey) => {
    // 1. Get global flag
    const { data: flag, error } = await supabase
      .from('feature_flags')
      .select('*')
      .eq('feature_key', featureKey)
      .maybeSingle();
    if (error || !flag) return false;

    // 2. Check for tenant override
    const { data: override, error: oerr } = await supabase
      .from('tenant_feature_overrides')
      .select('enabled')
      .eq('tenant_id', tenantId)
      .eq('feature_flag_id', flag.id)
      .maybeSingle();
    if (oerr) return flag.default_enabled;

    // 3. If override exists, return it; otherwise global default
    return override ? override.enabled : flag.default_enabled;
  },

  // Get effective flags for all features for a tenant
  getEffectiveFlagsForTenant: async (tenantId) => {
    // Get all flags
    const { data: flags, error } = await supabase
      .from('feature_flags')
      .select('*');
    if (error) throw error;

    // Get tenant overrides
    const { data: overrides, error: oerr } = await supabase
      .from('tenant_feature_overrides')
      .select('feature_flag_id, enabled')
      .eq('tenant_id', tenantId);
    if (oerr) throw oerr;

    const overrideMap = {};
    overrides.forEach(o => overrideMap[o.feature_flag_id] = o.enabled);

    return flags.map(flag => ({
      ...flag,
      effective_enabled: overrideMap[flag.id] !== undefined ? overrideMap[flag.id] : flag.default_enabled,
    }));
  },
};