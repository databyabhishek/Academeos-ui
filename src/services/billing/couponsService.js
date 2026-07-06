import { supabase } from '../../lib/supabase';

export const couponsService = {
  // ---------- CRUD ----------
  getCoupons: async (filters = {}) => {
    let query = supabase
      .from('coupons')
      .select('*')
      .order('created_at', { ascending: false });

    if (filters.is_active !== undefined) query = query.eq('is_active', filters.is_active);
    if (filters.code) query = query.ilike('code', `%${filters.code}%`);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  getCoupon: async (id) => {
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  createCoupon: async (data) => {
    const { data: result, error } = await supabase
      .from('coupons')
      .insert([data])
      .select()
      .single();
    if (error) throw error;
    return result;
  },

  updateCoupon: async (id, updates) => {
    const { data, error } = await supabase
      .from('coupons')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  deleteCoupon: async (id) => {
    const { error } = await supabase
      .from('coupons')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return { success: true };
  },

  // ---------- Validate a coupon ----------
  validateCoupon: async (code) => {
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', code)
      .eq('is_active', true)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    // Check expiry
    if (data.expiry_date && new Date(data.expiry_date) < new Date()) {
      return null;
    }
    return data;
  },

  // ---------- Apply coupon to a subscription (placeholder) ----------
  applyCoupon: async (tenantId, couponCode) => {
    const coupon = await couponsService.validateCoupon(couponCode);
    if (!coupon) throw new Error('Invalid or expired coupon.');
    // Calculate discount and apply to invoice or subscription
    // For MVP, we return the coupon details
    return coupon;
  },
};