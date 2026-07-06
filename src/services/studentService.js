import { supabase } from '../lib/supabase';

// Helper to get current user's tenant_id from auth store (we'll pass it)
export const studentService = {
  // Get all students for the current tenant
  getStudents: async (tenantId, searchTerm = '') => {
    let query = supabase
      .from('students')
      .select('id, name, batch, fee_paid, total_fee, fee_status, attendance, guardian_phone, admission_no, created_at')
      .eq('tenant_id', tenantId)
      .order('name');

    if (searchTerm) {
      query = query.ilike('name', `%${searchTerm}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  // Get a single student by ID
  getStudent: async (id, tenantId) => {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .single();
    if (error) throw error;
    return data;
  },

  // Create a new student
  createStudent: async (studentData) => {
    const { data, error } = await supabase
      .from('students')
      .insert([studentData])
      .select('id, name, batch, fee_paid, total_fee, fee_status, attendance, guardian_phone, admission_no')
      .single();
    if (error) throw error;
    return data;
  },

  // Update an existing student
  updateStudent: async (id, studentData, tenantId) => {
    const { data, error } = await supabase
      .from('students')
      .update(studentData)
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // Delete a student
  deleteStudent: async (id, tenantId) => {
    const { error } = await supabase
      .from('students')
      .delete()
      .eq('id', id)
      .eq('tenant_id', tenantId);
    if (error) throw error;
    return { success: true };
  }
};