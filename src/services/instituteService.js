import { supabase } from '../lib/supabase';

export const instituteService = {
  // ---------- CRUD ----------
  getInstitutes: async (filters = {}, pagination = {}) => {
    const { search, status, plan, country, state, city, sortBy, sortOrder, limit = 20, offset = 0 } = filters;

    let query = supabase
      .from('institutes')
      .select(
        `
        *,
        branches:institute_branches(count),
        students:students(count),
        staff:staff(count),
        profiles:profiles(count)
      `,
        { count: 'exact' }
      )
      .order(sortBy || 'created_at', { ascending: sortOrder !== 'desc' });

    if (search) {
      query = query.or(
        `name.ilike.%${search}%,code.ilike.%${search}%,subdomain.ilike.%${search}%,owner_name.ilike.%${search}%,owner_email.ilike.%${search}%,phone.ilike.%${search}%`
      );
    }
    if (status) query = query.eq('status', status);
    if (plan) query = query.eq('plan', plan);
    if (country) query = query.eq('country', country);
    if (state) query = query.eq('state', state);
    if (city) query = query.eq('city', city);

    const { data, error, count } = await query.range(offset, offset + limit - 1);
    if (error) throw error;

    return { data, count };
  },

  getInstitute: async (id) => {
    const { data, error } = await supabase
      .from('institutes')
      .select(
        `
        *,
        branches:institute_branches(*),
        students:students(count),
        staff:staff(count),
        profiles:profiles(count)
      `
      )
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  createInstitute: async (data) => {
    const { data: result, error } = await supabase
      .from('institutes')
      .insert([data])
      .select()
      .single();
    if (error) throw error;
    return result;
  },

  updateInstitute: async (id, updates) => {
    const { data, error } = await supabase
      .from('institutes')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  deleteInstitute: async (id) => {
    // Soft delete – update status to 'suspended'
    const { data, error } = await supabase
      .from('institutes')
      .update({ status: 'suspended' })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // ---------- Actions ----------
  suspendInstitute: async (id) => {
    const { data, error } = await supabase
      .from('institutes')
      .update({ status: 'suspended' })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  activateInstitute: async (id) => {
    const { data, error } = await supabase
      .from('institutes')
      .update({ status: 'active' })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  resetTrial: async (id, days = 14) => {
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + days);
    const { data, error } = await supabase
      .from('institutes')
      .update({ trial_days: days, expiry_date: expiry.toISOString(), status: 'trial' })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  changePlan: async (id, plan, expiryDate = null) => {
    const updates = { plan };
    if (expiryDate) updates.expiry_date = expiryDate;
    const { data, error } = await supabase
      .from('institutes')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  resetOwnerPassword: async (ownerId) => {
    // Trigger password reset via Supabase Auth
    const { error } = await supabase.auth.admin.generateLink({
      type: 'recovery',
      user_id: ownerId,
    });
    if (error) throw new Error('Failed to send password reset email.');
    return { success: true };
  },

  // ---------- Stats ----------
  getInstituteStats: async (id) => {
    const [
      students,
      teachers,
      parents,
      staff,
      attendanceToday,
      feeCollection,
      pendingFees,
      upcomingExams,
      homework,
      storageData,
    ] = await Promise.all([
      supabase.from('students').select('*', { count: 'exact', head: true }).eq('tenant_id', id),
      supabase.from('staff').select('*', { count: 'exact', head: true }).eq('tenant_id', id).eq('designation', 'Teacher'),
      supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('tenant_id', id).eq('role', 'parent'),
      supabase.from('staff').select('*', { count: 'exact', head: true }).eq('tenant_id', id),
      supabase
        .from('attendance')
        .select('*', { count: 'exact', head: true })
        .eq('tenant_id', id)
        .eq('attendance_date', new Date().toISOString().split('T')[0])
        .eq('status', 'Present'),
      supabase.from('fee_payments').select('amount').eq('tenant_id', id).eq('payment_date', new Date().toISOString().split('T')[0]),
      supabase.from('student_fees').select('balance_amount').eq('tenant_id', id).gt('balance_amount', 0),
      supabase.from('exams').select('*', { count: 'exact', head: true }).eq('tenant_id', id).gte('start_date', new Date().toISOString().split('T')[0]),
      supabase.from('homework').select('*', { count: 'exact', head: true }).eq('tenant_id', id),
      // Storage – placeholder
      { data: { storage: 0 }, error: null },
    ]);

    const errors = [students, teachers, parents, staff, attendanceToday, feeCollection, pendingFees, upcomingExams, homework].filter(
      (r) => r.error
    );
    if (errors.length > 0) throw errors[0].error;

    const totalStudents = students.count;
    const totalTeachers = teachers.count;
    const totalParents = parents.count;
    const totalStaff = staff.count;
    const presentToday = attendanceToday.count;
    const totalFeeToday = feeCollection.data?.reduce((acc, p) => acc + p.amount, 0) || 0;
    const totalPending = pendingFees.data?.reduce((acc, f) => acc + f.balance_amount, 0) || 0;
    const upcomingExamsCount = upcomingExams.count;
    const homeworkCount = homework.count;
    const storageUsed = storageData.data?.storage || 0;

    return {
      totalStudents,
      totalTeachers,
      totalParents,
      totalStaff,
      attendanceToday: presentToday,
      feeCollection: totalFeeToday,
      pendingFees: totalPending,
      upcomingExams: upcomingExamsCount,
      homework: homeworkCount,
      storageUsed,
    };
  },

  // ---------- Branches ----------
  getBranches: async (instituteId) => {
    const { data, error } = await supabase
      .from('institute_branches')
      .select('*')
      .eq('institute_id', instituteId)
      .order('name');
    if (error) throw error;
    return data;
  },

  createBranch: async (data) => {
    const { data: result, error } = await supabase
      .from('institute_branches')
      .insert([data])
      .select()
      .single();
    if (error) throw error;
    return result;
  },

  updateBranch: async (id, updates) => {
    const { data, error } = await supabase
      .from('institute_branches')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  deleteBranch: async (id) => {
    const { error } = await supabase
      .from('institute_branches')
      .update({ status: 'inactive' })
      .eq('id', id);
    if (error) throw error;
    return { success: true };
  },

  // ---------- Users (within institute) ----------
  getInstituteUsers: async (instituteId, role = null) => {
    let query = supabase.from('profiles').select('*').eq('tenant_id', instituteId);
    if (role) query = query.eq('role', role);
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  // ---------- Feature Overrides ----------
  getFeatureOverrides: async (instituteId) => {
    const { data, error } = await supabase
      .from('tenant_feature_overrides')
      .select(
        `
        *,
        feature_flag:feature_flags(feature_key, feature_name, default_enabled)
      `
      )
      .eq('tenant_id', instituteId);
    if (error) throw error;
    return data;
  },

  setFeatureOverride: async (instituteId, flagId, enabled) => {
    const { data, error } = await supabase
      .from('tenant_feature_overrides')
      .upsert(
        {
          tenant_id: instituteId,
          feature_flag_id: flagId,
          enabled,
        },
        { onConflict: 'tenant_id,feature_flag_id' }
      )
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // ---------- Billing (placeholders) ----------
  getInvoices: async (instituteId) => {
    // Placeholder – you can integrate with Stripe later
    return [];
  },

  // ---------- Audit Logs ----------
  getAuditLogs: async (instituteId, limit = 20) => {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('tenant_id', instituteId)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data;
  },
};