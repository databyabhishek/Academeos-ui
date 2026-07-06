import { supabase } from '../lib/supabase';

/**
 * Fee Management Service – All Supabase interactions for fee management.
 */
export const feeService = {
  // ============================================================
  // FEE STRUCTURES
  // ============================================================

  /**
   * Get all fee structures for a tenant.
   * @param {string} tenantId
   * @param {object} filters - { batchId, academicYear, isActive }
   * @returns {Promise<Array>}
   */
  getFeeStructures: async (tenantId, filters = {}) => {
    let query = supabase
      .from('fee_structures')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false });

    if (filters.batchId) {
      query = query.eq('batch_id', filters.batchId);
    }
    if (filters.academicYear) {
      query = query.eq('academic_year', filters.academicYear);
    }
    if (filters.isActive !== undefined) {
      query = query.eq('is_active', filters.isActive);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /**
   * Get a single fee structure by ID.
   * @param {string} id
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  getFeeStructure: async (id, tenantId) => {
    const { data, error } = await supabase
      .from('fee_structures')
      .select('*')
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .single();
    if (error) throw error;
    return data;
  },

  /**
   * Create a new fee structure.
   * @param {object} data - { tenant_id, batch_id, academic_year, fee_name, total_amount, due_date, late_fee, is_active }
   * @returns {Promise<object>}
   */
  createFeeStructure: async (data) => {
    const { data: result, error } = await supabase
      .from('fee_structures')
      .insert([data])
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new Error('A fee structure with this name already exists for this batch and academic year.');
      }
      throw error;
    }
    return result;
  },

  /**
   * Update an existing fee structure.
   * @param {string} id
   * @param {object} updates
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  updateFeeStructure: async (id, updates, tenantId) => {
    const { data, error } = await supabase
      .from('fee_structures')
      .update(updates)
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new Error('A fee structure with this name already exists for this batch and academic year.');
      }
      throw error;
    }
    return data;
  },

  /**
   * Delete a fee structure.
   * @param {string} id
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  deleteFeeStructure: async (id, tenantId) => {
    // Check if it has associated student fees
    const { count, error: countError } = await supabase
      .from('student_fees')
      .select('*', { count: 'exact', head: true })
      .eq('fee_structure_id', id)
      .eq('tenant_id', tenantId);

    if (countError) throw countError;

    if (count > 0) {
      throw new Error('Cannot delete fee structure with existing student fee records.');
    }

    const { error } = await supabase
      .from('fee_structures')
      .delete()
      .eq('id', id)
      .eq('tenant_id', tenantId);

    if (error) throw error;
    return { success: true };
  },

  // ============================================================
  // STUDENT FEES
  // ============================================================

  /**
   * Assign a fee structure to a specific student.
   * @param {object} data - { tenant_id, student_id, fee_structure_id, total_amount, due_date }
   * @returns {Promise<object>}
   */
  assignFeeToStudent: async (data) => {
    // Validate duplicate assignment
    const { data: existing, error: checkError } = await supabase
      .from('student_fees')
      .select('id')
      .eq('tenant_id', data.tenant_id)
      .eq('student_id', data.student_id)
      .eq('fee_structure_id', data.fee_structure_id)
      .maybeSingle();

    if (checkError) throw checkError;

    if (existing) {
      throw new Error('This fee structure is already assigned to this student.');
    }

    const { data: result, error } = await supabase
      .from('student_fees')
      .insert([{
        tenant_id: data.tenant_id,
        student_id: data.student_id,
        fee_structure_id: data.fee_structure_id,
        total_amount: data.total_amount,
        due_date: data.due_date || null,
        payment_status: 'Pending',
      }])
      .select()
      .single();

    if (error) throw error;
    return result;
  },

  /**
   * Assign a fee structure to all students in a batch.
   * @param {string} tenantId
   * @param {object} data - { fee_structure_id, batch_id, academic_year, total_amount, due_date }
   * @returns {Promise<Array>}
   */
  assignFeeToBatch: async (tenantId, data) => {
    // Get all students in the batch
    const { data: students, error: studentError } = await supabase
      .from('students')
      .select('id')
      .eq('tenant_id', tenantId)
      .eq('batch', data.batch_id);

    if (studentError) throw studentError;

    if (students.length === 0) {
      throw new Error('No students found in this batch.');
    }

    // Prepare fee assignments
    const assignments = students.map(student => ({
      tenant_id: tenantId,
      student_id: student.id,
      fee_structure_id: data.fee_structure_id,
      total_amount: data.total_amount,
      due_date: data.due_date || null,
      payment_status: 'Pending',
    }));

    // Insert in batches to avoid size limits (Supabase limit is ~1000)
    const batchSize = 500;
    const results = [];

    for (let i = 0; i < assignments.length; i += batchSize) {
      const batch = assignments.slice(i, i + batchSize);
      const { data: inserted, error } = await supabase
        .from('student_fees')
        .insert(batch)
        .select();

      if (error) throw error;
      results.push(...inserted);
    }

    return results;
  },

  /**
   * Get all student fees with optional filters.
   * @param {string} tenantId
   * @param {object} filters - { studentId, status, batchId, fromDate, toDate }
   * @returns {Promise<Array>}
   */
  getStudentFees: async (tenantId, filters = {}) => {
    let query = supabase
      .from('student_fees')
      .select(`
        *,
        student:student_id (id, name, batch),
        fee_structure:fee_structure_id (fee_name, academic_year)
      `)
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false });

    if (filters.studentId) {
      query = query.eq('student_id', filters.studentId);
    }
    if (filters.status) {
      query = query.eq('payment_status', filters.status);
    }
    if (filters.batchId) {
      query = query.eq('student.batch', filters.batchId);
    }
    if (filters.fromDate) {
      query = query.gte('created_at', filters.fromDate);
    }
    if (filters.toDate) {
      query = query.lte('created_at', filters.toDate);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /**
   * Get all pending fees (balance > 0).
   * @param {string} tenantId
   * @param {object} filters - { studentId, batchId }
   * @returns {Promise<Array>}
   */
  getPendingFees: async (tenantId, filters = {}) => {
    let query = supabase
      .from('student_fees')
      .select(`
        *,
        student:student_id (id, name, batch, guardian_phone),
        fee_structure:fee_structure_id (fee_name, academic_year)
      `)
      .eq('tenant_id', tenantId)
      .gt('balance_amount', 0)
      .order('due_date', { ascending: true });

    if (filters.studentId) {
      query = query.eq('student_id', filters.studentId);
    }
    if (filters.batchId) {
      query = query.eq('student.batch', filters.batchId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /**
   * Get all fully paid fees.
   * @param {string} tenantId
   * @param {object} filters - { studentId, batchId, fromDate, toDate }
   * @returns {Promise<Array>}
   */
  getPaidFees: async (tenantId, filters = {}) => {
    let query = supabase
      .from('student_fees')
      .select(`
        *,
        student:student_id (id, name, batch),
        fee_structure:fee_structure_id (fee_name, academic_year)
      `)
      .eq('tenant_id', tenantId)
      .eq('payment_status', 'Paid')
      .order('updated_at', { ascending: false });

    if (filters.studentId) {
      query = query.eq('student_id', filters.studentId);
    }
    if (filters.batchId) {
      query = query.eq('student.batch', filters.batchId);
    }
    if (filters.fromDate) {
      query = query.gte('updated_at', filters.fromDate);
    }
    if (filters.toDate) {
      query = query.lte('updated_at', filters.toDate);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /**
   * Update a student fee record (manual adjustment).
   * @param {string} id
   * @param {object} updates - { total_amount, due_date, payment_status }
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  updateStudentFee: async (id, updates, tenantId) => {
    // Validate payment status changes
    if (updates.payment_status === 'Paid') {
      const { data: fee, error: fetchError } = await supabase
        .from('student_fees')
        .select('balance_amount')
        .eq('id', id)
        .eq('tenant_id', tenantId)
        .single();

      if (fetchError) throw fetchError;

      if (fee.balance_amount > 0) {
        throw new Error('Cannot mark as Paid when balance is not zero. Please record payments first.');
      }
    }

    const { data, error } = await supabase
      .from('student_fees')
      .update(updates)
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // ============================================================
  // FEE PAYMENTS
  // ============================================================

  /**
   * Record a payment for a student fee.
   * @param {object} data - { tenant_id, student_fee_id, payment_date, payment_mode, transaction_reference, amount, remarks, collected_by }
   * @returns {Promise<object>}
   */
  recordPayment: async (data) => {
    // Validate payment amount doesn't exceed balance
    const { data: fee, error: fetchError } = await supabase
      .from('student_fees')
      .select('balance_amount, total_amount, payment_status')
      .eq('id', data.student_fee_id)
      .eq('tenant_id', data.tenant_id)
      .single();

    if (fetchError) throw fetchError;

    if (data.amount <= 0) {
      throw new Error('Payment amount must be greater than zero.');
    }

    if (data.amount > fee.balance_amount && fee.balance_amount > 0) {
      throw new Error(`Payment amount (₹${data.amount}) exceeds the remaining balance (₹${fee.balance_amount}).`);
    }

    if (fee.balance_amount === 0) {
      throw new Error('This fee has already been fully paid.');
    }

    // Record the payment (trigger will update student_fees)
    const { data: result, error } = await supabase
      .from('fee_payments')
      .insert([data])
      .select(`
        *,
        student_fee:student_fee_id (
          student_id,
          total_amount,
          amount_paid,
          balance_amount,
          payment_status
        )
      `)
      .single();

    if (error) throw error;
    return result;
  },

  /**
   * Update a payment record (e.g., correction).
   * @param {string} id
   * @param {object} updates - { payment_mode, transaction_reference, remarks }
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  updatePayment: async (id, updates, tenantId) => {
    // Don't allow updating amount – that should be a refund/correction via delete + new
    const allowedUpdates = {
      payment_mode: updates.payment_mode,
      transaction_reference: updates.transaction_reference,
      remarks: updates.remarks,
    };

    const { data, error } = await supabase
      .from('fee_payments')
      .update(allowedUpdates)
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Delete a payment (reverse the payment).
   * @param {string} id
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  deletePayment: async (id, tenantId) => {
    // The trigger will automatically update the student_fees balance
    const { error } = await supabase
      .from('fee_payments')
      .delete()
      .eq('id', id)
      .eq('tenant_id', tenantId);

    if (error) throw error;
    return { success: true };
  },

  /**
   * Get payment history for a student.
   * @param {string} tenantId
   * @param {string} studentId
   * @param {object} filters - { fromDate, toDate }
   * @returns {Promise<Array>}
   */
  getPaymentHistory: async (tenantId, studentId, filters = {}) => {
    let query = supabase
      .from('fee_payments')
      .select(`
        *,
        student_fee:student_fee_id (
          total_amount,
          fee_structure:fee_structure_id (fee_name, academic_year)
        ),
        collected_by_profile:collected_by (id, full_name)
      `)
      .eq('tenant_id', tenantId)
      .eq('student_fee.student_id', studentId)
      .order('payment_date', { ascending: false });

    if (filters.fromDate) {
      query = query.gte('payment_date', filters.fromDate);
    }
    if (filters.toDate) {
      query = query.lte('payment_date', filters.toDate);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /**
   * Get daily collection summary.
   * @param {string} tenantId
   * @param {string} date - YYYY-MM-DD
   * @returns {Promise<object>} { total, count, byMode }
   */
  getDailyCollection: async (tenantId, date) => {
    const { data, error } = await supabase
      .from('fee_payments')
      .select('amount, payment_mode')
      .eq('tenant_id', tenantId)
      .eq('payment_date', date);

    if (error) throw error;

    const total = data.reduce((sum, p) => sum + p.amount, 0);
    const byMode = {};
    data.forEach(p => {
      byMode[p.payment_mode] = (byMode[p.payment_mode] || 0) + p.amount;
    });

    return {
      total,
      count: data.length,
      byMode,
      records: data,
    };
  },

  /**
   * Get monthly collection summary.
   * @param {string} tenantId
   * @param {string} month - YYYY-MM
   * @returns {Promise<object>} { total, dailyBreakdown }
   */
  getMonthlyCollection: async (tenantId, month) => {
    const [year, monthNum] = month.split('-');
    const startDate = new Date(year, monthNum - 1, 1).toISOString().split('T')[0];
    const endDate = new Date(year, monthNum, 0).toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('fee_payments')
      .select('amount, payment_date')
      .eq('tenant_id', tenantId)
      .gte('payment_date', startDate)
      .lte('payment_date', endDate)
      .order('payment_date', { ascending: true });

    if (error) throw error;

    const total = data.reduce((sum, p) => sum + p.amount, 0);
    const dailyBreakdown = {};
    data.forEach(p => {
      dailyBreakdown[p.payment_date] = (dailyBreakdown[p.payment_date] || 0) + p.amount;
    });

    return {
      total,
      totalCount: data.length,
      dailyBreakdown,
      records: data,
    };
  },

  // ============================================================
  // DASHBOARD HELPERS
  // ============================================================

  /**
   * Get total collection for a date range.
   * @param {string} tenantId
   * @param {string} startDate
   * @param {string} endDate
   * @returns {Promise<number>}
   */
  getTotalCollection: async (tenantId, startDate, endDate) => {
    const { data, error } = await supabase
      .from('fee_payments')
      .select('amount')
      .eq('tenant_id', tenantId)
      .gte('payment_date', startDate)
      .lte('payment_date', endDate);

    if (error) throw error;
    return data.reduce((sum, p) => sum + p.amount, 0);
  },

  /**
   * Get total outstanding balance for a tenant.
   * @param {string} tenantId
   * @returns {Promise<number>}
   */
  getOutstandingBalance: async (tenantId) => {
    const { data, error } = await supabase
      .from('student_fees')
      .select('balance_amount')
      .eq('tenant_id', tenantId)
      .gt('balance_amount', 0);

    if (error) throw error;
    return data.reduce((sum, f) => sum + f.balance_amount, 0);
  },

  /**
   * Get count of students with pending fees.
   * @param {string} tenantId
   * @returns {Promise<number>}
   */
  getPendingStudentCount: async (tenantId) => {
    const { count, error } = await supabase
      .from('student_fees')
      .select('student_id', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .gt('balance_amount', 0);

    if (error) throw error;
    return count || 0;
  },
// ============================================================
// REPORT FUNCTIONS
// ============================================================

/**
 * Get pending fees with student details, including overdue days.
 * @param {string} tenantId
 * @param {object} filters - { batch, status, fromDate, toDate, minBalance }
 * @param {object} pagination - { limit, offset }
 * @returns {Promise<Array>}
 */
getPendingFeesReport: async (tenantId, filters = {}, pagination = {}) => {
  let query = supabase
    .from('student_fees')
    .select(`
      id,
      total_amount,
      amount_paid,
      balance_amount,
      payment_status,
      due_date,
      student:student_id (
        id,
        name,
        batch,
        guardian_phone
      ),
      fee_structure:fee_structure_id (
        fee_name,
        academic_year
      )
    `)
    .eq('tenant_id', tenantId)
    .gt('balance_amount', 0)
    .order('due_date', { ascending: true });

  if (filters.batch) {
    query = query.eq('student.batch', filters.batch);
  }
  if (filters.status && filters.status !== 'all') {
    query = query.eq('payment_status', filters.status);
  }
  if (filters.fromDate) {
    query = query.gte('created_at', filters.fromDate);
  }
  if (filters.toDate) {
    query = query.lte('created_at', filters.toDate);
  }
  if (filters.minBalance) {
    query = query.gte('balance_amount', filters.minBalance);
  }

  // Pagination
  if (pagination.limit) {
    query = query.range(
      pagination.offset || 0,
      (pagination.offset || 0) + pagination.limit - 1
    );
  }

  const { data, error } = await query;
  if (error) throw error;

  // Calculate days overdue for each record
  const today = new Date();
  return data.map(record => {
    let daysOverdue = 0;
    if (record.due_date) {
      const due = new Date(record.due_date);
      if (due < today) {
        daysOverdue = Math.floor((today - due) / (1000 * 60 * 60 * 24));
      }
    }
    return {
      ...record,
      days_overdue: daysOverdue,
    };
  });
},

/**
 * Get summary statistics for fee reports (total pending, total overdue, etc.)
 * @param {string} tenantId
 * @returns {Promise<object>}
 */
getFeeSummary: async (tenantId) => {
  // Total outstanding balance
  const { data: outstandingData, error: err1 } = await supabase
    .from('student_fees')
    .select('balance_amount, payment_status, due_date')
    .eq('tenant_id', tenantId);

  if (err1) throw err1;

  let totalPending = 0;
  let totalOverdue = 0;
  let totalCollected = 0;
  let totalAssignments = outstandingData.length;

  const today = new Date();

  outstandingData.forEach(record => {
    totalPending += record.balance_amount || 0;
    // Check if overdue
    if (record.due_date && record.balance_amount > 0) {
      const due = new Date(record.due_date);
      if (due < today) {
        totalOverdue += record.balance_amount;
      }
    }
    // Track collected: we need total collected from all fees – we can compute from payments
  });

  // Get total collected from fee_payments
  const { data: paymentsData, error: err2 } = await supabase
    .from('fee_payments')
    .select('amount')
    .eq('tenant_id', tenantId);

  if (err2) throw err2;
  totalCollected = paymentsData.reduce((sum, p) => sum + p.amount, 0);

  return {
    totalPending,
    totalOverdue,
    totalCollected,
    totalAssignments,
    overdueCount: outstandingData.filter(r => r.due_date && new Date(r.due_date) < today && r.balance_amount > 0).length,
  };
},

/**
 * Get student fee ledger (all fee records and payments for a student)
 * @param {string} tenantId
 * @param {string} studentId
 * @returns {Promise<object>} { fees: [...], payments: [...], summary: {...} }
 */
getStudentLedger: async (tenantId, studentId) => {
  // Get all student fees for this student
  const { data: fees, error: err1 } = await supabase
    .from('student_fees')
    .select(`
      id,
      total_amount,
      amount_paid,
      balance_amount,
      payment_status,
      due_date,
      created_at,
      fee_structure:fee_structure_id (
        fee_name,
        academic_year
      )
    `)
    .eq('tenant_id', tenantId)
    .eq('student_id', studentId)
    .order('created_at', { ascending: true });

  if (err1) throw err1;

  // Get all payments for this student
  const { data: payments, error: err2 } = await supabase
    .from('fee_payments')
    .select(`
      id,
      payment_date,
      payment_mode,
      transaction_reference,
      amount,
      remarks,
      created_at,
      student_fee_id,
      collected_by_profile:collected_by (
        full_name
      )
    `)
    .eq('tenant_id', tenantId)
    .in('student_fee_id', fees.map(f => f.id))
    .order('payment_date', { ascending: true });

  if (err2) throw err2;

  // Build summary
  const totalFee = fees.reduce((sum, f) => sum + f.total_amount, 0);
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const balance = totalFee - totalPaid;

  return {
    fees,
    payments,
    summary: {
      totalFee,
      totalPaid,
      balance,
      feeCount: fees.length,
      paymentCount: payments.length,
    }
  };
},

/**
 * Get defaulters (students with overdue fees)
 * @param {string} tenantId
 * @param {object} filters - { batch, minDaysOverdue }
 * @returns {Promise<Array>}
 */
getDefaulters: async (tenantId, filters = {}) => {
  const today = new Date().toISOString().split('T')[0];

  let query = supabase
    .from('student_fees')
    .select(`
      id,
      total_amount,
      amount_paid,
      balance_amount,
      due_date,
      student:student_id (
        id,
        name,
        batch,
        guardian_phone,
        email
      ),
      fee_structure:fee_structure_id (
        fee_name
      )
    `)
    .eq('tenant_id', tenantId)
    .gt('balance_amount', 0)
    .lt('due_date', today) // due_date < today means overdue
    .order('due_date', { ascending: true });

  if (filters.batch) {
    query = query.eq('student.batch', filters.batch);
  }

  const { data, error } = await query;
  if (error) throw error;

  // Group by student to get per-student total overdue
  const studentMap = {};
  data.forEach(record => {
    const studentId = record.student.id;
    if (!studentMap[studentId]) {
      studentMap[studentId] = {
        student: record.student,
        totalOverdue: 0,
        feeRecords: [],
      };
    }
    studentMap[studentId].totalOverdue += record.balance_amount;
    studentMap[studentId].feeRecords.push({
      fee_name: record.fee_structure.fee_name,
      balance: record.balance_amount,
      due_date: record.due_date,
    });
  });

  // Convert to array and sort by total overdue descending
  const result = Object.values(studentMap).map(s => ({
    ...s,
    daysOverdue: Math.floor(
      (new Date() - new Date(s.feeRecords[0].due_date)) / (1000 * 60 * 60 * 24)
    ),
  })).sort((a, b) => b.totalOverdue - a.totalOverdue);

  // Apply minDaysOverdue filter
  if (filters.minDaysOverdue) {
    return result.filter(s => s.daysOverdue >= filters.minDaysOverdue);
  }

  return result;
},
// ============================================================
// DASHBOARD FUNCTIONS
// ============================================================

/**
 * Get fee dashboard metrics: collection totals, outstanding, overdue.
 * @param {string} tenantId
 * @param {string} today - YYYY-MM-DD
 * @returns {Promise<object>}
 */
getFeeDashboardMetrics: async (tenantId, today) => {
  // 1. Collection totals
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekAgoStr = weekAgo.toISOString().split('T')[0];
  
  const monthAgo = new Date();
  monthAgo.setDate(monthAgo.getDate() - 30);
  const monthAgoStr = monthAgo.toISOString().split('T')[0];

  // Get all payments for the period
  const { data: payments, error: err1 } = await supabase
    .from('fee_payments')
    .select('amount, payment_date')
    .eq('tenant_id', tenantId);

  if (err1) throw err1;

  const todayPayments = payments.filter(p => p.payment_date === today);
  const weekPayments = payments.filter(p => p.payment_date >= weekAgoStr);
  const monthPayments = payments.filter(p => p.payment_date >= monthAgoStr);

  const totalCollection = payments.reduce((sum, p) => sum + p.amount, 0);

  // 2. Outstanding & Overdue
  const { data: fees, error: err2 } = await supabase
    .from('student_fees')
    .select('balance_amount, payment_status, due_date, student_id')
    .eq('tenant_id', tenantId);

  if (err2) throw err2;

  const now = new Date();
  let totalOutstanding = 0;
  let overdueAmount = 0;
  let overdueStudents = new Set();
  let pendingStudents = new Set();

  fees.forEach(fee => {
    const balance = fee.balance_amount || 0;
    if (balance > 0) {
      totalOutstanding += balance;
      pendingStudents.add(fee.student_id);
      
      if (fee.due_date) {
        const due = new Date(fee.due_date);
        if (due < now) {
          overdueAmount += balance;
          overdueStudents.add(fee.student_id);
        }
      }
    }
  });

  return {
    collection: {
      today: todayPayments.reduce((sum, p) => sum + p.amount, 0),
      week: weekPayments.reduce((sum, p) => sum + p.amount, 0),
      month: monthPayments.reduce((sum, p) => sum + p.amount, 0),
      total: totalCollection,
    },
    outstanding: {
      total: totalOutstanding,
      pendingStudents: pendingStudents.size,
      overdueAmount: overdueAmount,
      overdueStudents: overdueStudents.size,
    },
  };
},

/**
 * Get collection trend for the last N days.
 * @param {string} tenantId
 * @param {number} days - default 30
 * @returns {Promise<Array>} [{ date, amount }]
 */
getCollectionTrend: async (tenantId, days = 30) => {
  const endDate = new Date().toISOString().split('T')[0];
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const startDateStr = startDate.toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('fee_payments')
    .select('amount, payment_date')
    .eq('tenant_id', tenantId)
    .gte('payment_date', startDateStr)
    .lte('payment_date', endDate)
    .order('payment_date', { ascending: true });

  if (error) throw error;

  // Group by date
  const map = {};
  data.forEach(p => {
    map[p.payment_date] = (map[p.payment_date] || 0) + p.amount;
  });

  // Fill missing dates with 0
  const result = [];
  const current = new Date(startDateStr);
  const end = new Date(endDate);
  while (current <= end) {
    const dateStr = current.toISOString().split('T')[0];
    result.push({
      date: dateStr,
      amount: map[dateStr] || 0,
    });
    current.setDate(current.getDate() + 1);
  }

  return result;
},

/**
 * Get monthly collection for the last N months.
 * @param {string} tenantId
 * @param {number} months - default 12
 * @returns {Promise<Array>} [{ month, amount }]
 */
getMonthlyCollectionTrend: async (tenantId, months = 12) => {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - months);
  const endDateStr = endDate.toISOString().split('T')[0];
  const startDateStr = startDate.toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('fee_payments')
    .select('amount, payment_date')
    .eq('tenant_id', tenantId)
    .gte('payment_date', startDateStr)
    .lte('payment_date', endDateStr);

  if (error) throw error;

  // Group by month
  const map = {};
  data.forEach(p => {
    const month = p.payment_date.slice(0, 7); // YYYY-MM
    map[month] = (map[month] || 0) + p.amount;
  });

  // Fill missing months with 0
  const result = [];
  const current = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  const end = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
  while (current <= end) {
    const monthStr = current.toISOString().slice(0, 7);
    result.push({
      month: monthStr,
      amount: map[monthStr] || 0,
    });
    current.setMonth(current.getMonth() + 1);
  }

  return result;
},

/**
 * Get payment method breakdown (pie chart).
 * @param {string} tenantId
 * @param {string} startDate - optional
 * @param {string} endDate - optional
 * @returns {Promise<Array>} [{ mode, amount }]
 */
getPaymentMethodBreakdown: async (tenantId, startDate = null, endDate = null) => {
  let query = supabase
    .from('fee_payments')
    .select('amount, payment_mode')
    .eq('tenant_id', tenantId);

  if (startDate) {
    query = query.gte('payment_date', startDate);
  }
  if (endDate) {
    query = query.lte('payment_date', endDate);
  }

  const { data, error } = await query;
  if (error) throw error;

  const map = {};
  data.forEach(p => {
    map[p.payment_mode] = (map[p.payment_mode] || 0) + p.amount;
  });

  return Object.entries(map).map(([mode, amount]) => ({
    mode,
    amount,
  }));
},

/**
 * Get recent payments (latest N).
 * @param {string} tenantId
 * @param {number} limit - default 10
 * @returns {Promise<Array>}
 */
getRecentPayments: async (tenantId, limit = 10) => {
  const { data, error } = await supabase
    .from('fee_payments')
    .select(`
      id,
      amount,
      payment_date,
      payment_mode,
      transaction_reference,
      student_fee:student_fee_id (
        student:student_id (
          id,
          name,
          batch
        )
      ),
      collected_by_profile:collected_by (
        full_name
      )
    `)
    .eq('tenant_id', tenantId)
    .order('payment_date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
},
};

