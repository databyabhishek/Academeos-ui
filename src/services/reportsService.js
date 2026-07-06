import { supabase } from '../lib/supabase';

export const reportsService = {
  // ---------- STUDENT REPORT ----------
  getStudentReport: async (tenantId, filters = {}) => {
    const { batch, classId, status, fromDate, toDate, search, limit = 20, offset = 0 } = filters;
    let query = supabase
      .from('students')
      .select('id, name, admission_no, batch, fee_status, attendance, guardian_phone, created_at', { count: 'exact' })
      .eq('tenant_id', tenantId)
      .order('name');

    if (batch) query = query.eq('batch', batch);
    if (status) query = query.eq('fee_status', status);
    if (search) query = query.ilike('name', `%${search}%`);
    if (fromDate) query = query.gte('created_at', fromDate);
    if (toDate) query = query.lte('created_at', toDate);

    const { data, error, count } = await query.range(offset, offset + limit - 1);
    if (error) throw error;
    return { data, count };
  },

  // ---------- ATTENDANCE REPORT ----------
  getAttendanceReport: async (tenantId, filters = {}) => {
    const { batch, fromDate, toDate, studentId, status, limit = 20, offset = 0 } = filters;
    let query = supabase
      .from('attendance')
      .select(`
        id,
        attendance_date,
        status,
        student:student_id (id, name, batch, admission_no)
      `, { count: 'exact' })
      .eq('tenant_id', tenantId)
      .order('attendance_date', { ascending: false });

    if (batch) query = query.eq('student.batch', batch);
    if (studentId) query = query.eq('student_id', studentId);
    if (status) query = query.eq('status', status);
    if (fromDate) query = query.gte('attendance_date', fromDate);
    if (toDate) query = query.lte('attendance_date', toDate);

    const { data, error, count } = await query.range(offset, offset + limit - 1);
    if (error) throw error;
    return { data, count };
  },

  // ---------- FEE REPORT ----------
  getFeeReport: async (tenantId, filters = {}) => {
    // TODO: implement
    return { data: [], count: 0 };
  },

  // ---------- TEACHER REPORT ----------
  getTeacherReport: async (tenantId, filters = {}) => {
    // TODO: implement
    return { data: [], count: 0 };
  },

  // ---------- EXAMINATION REPORT ----------
  getExaminationReport: async (tenantId, filters = {}) => {
    // TODO: implement
    return { data: [], count: 0 };
  },

  // ---------- PARENT REPORT ----------
  getParentReport: async (tenantId, filters = {}) => {
    // TODO: implement
    return { data: [], count: 0 };
  },

  // ---------- REVENUE REPORT ----------
  getRevenueReport: async (tenantId, filters = {}) => {
    // TODO: implement
    return { data: [], count: 0 };
  },

  // ---------- SUBSCRIPTION REPORT ----------
  getSubscriptionReport: async (tenantId, filters = {}) => {
    // TODO: implement
    return { data: [], count: 0 };
  },

  // ---------- PLATFORM REPORT (Super Admin) ----------
  getPlatformReport: async (filters = {}) => {
    // TODO: implement
    return { data: [], count: 0 };
  },
};