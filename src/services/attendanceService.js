import { supabase } from '../lib/supabase';

/**
 * Attendance Service – All Supabase interactions for attendance.
 * All functions require a valid tenant_id for isolation.
 */
export const attendanceService = {
  /**
   * Get all attendance records for a tenant, optionally filtered by date range.
   * @param {string} tenantId - The tenant ID
   * @param {object} filters - { startDate, endDate, batch, studentId, status }
   * @returns {Promise<Array>} List of attendance records with student details
   */
  getAttendance: async (tenantId, filters = {}) => {
    const { startDate, endDate, batch, studentId, status } = filters;

    let query = supabase
      .from('attendance')
      .select(`
        *,
        student:student_id (
          id,
          name,
          batch,
          fee_status
        )
      `)
      .eq('tenant_id', tenantId)
      .order('attendance_date', { ascending: false });

    if (startDate) {
      query = query.gte('attendance_date', startDate);
    }
    if (endDate) {
      query = query.lte('attendance_date', endDate);
    }
    if (batch) {
      query = query.eq('batch_id', batch);
    }
    if (studentId) {
      query = query.eq('student_id', studentId);
    }
    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /**
   * Get attendance for a specific date.
   * @param {string} tenantId
   * @param {string} date - YYYY-MM-DD
   * @param {string} batch - Optional batch name
   * @returns {Promise<Array>}
   */
  getAttendanceByDate: async (tenantId, date, batch = null) => {
    let query = supabase
      .from('attendance')
      .select(`
        *,
        student:student_id (
          id,
          name,
          batch,
          fee_status
        )
      `)
      .eq('tenant_id', tenantId)
      .eq('attendance_date', date)
      .order('created_at', { ascending: true });

    if (batch) {
      query = query.eq('batch_id', batch);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /**
   * Get attendance grouped by batch for a date range.
   * @param {string} tenantId
   * @param {string} startDate
   * @param {string} endDate
   * @returns {Promise<Array>}
   */
  getAttendanceByBatch: async (tenantId, startDate, endDate) => {
    const { data, error } = await supabase
      .from('attendance')
      .select(`
        batch_id,
        status,
        attendance_date,
        student:student_id (name)
      `)
      .eq('tenant_id', tenantId)
      .gte('attendance_date', startDate)
      .lte('attendance_date', endDate)
      .order('batch_id', { ascending: true });

    if (error) throw error;
    return data;
  },

  /**
   * Create a single attendance record.
   * @param {object} attendanceData - { tenant_id, student_id, batch_id, attendance_date, status, remarks, marked_by }
   * @returns {Promise<object>} Created record
   */
  createAttendance: async (attendanceData) => {
    const { data, error } = await supabase
      .from('attendance')
      .insert([attendanceData])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Create or update attendance for multiple students in one batch.
   * Uses upsert to avoid duplicates.
   * @param {string} tenantId
   * @param {Array} records - Array of attendance objects (each must include student_id, attendance_date, status, etc.)
   * @returns {Promise<Array>}
   */
  upsertAttendanceBatch: async (tenantId, records) => {
    // Ensure tenant_id is set on all records
    const payload = records.map(r => ({ ...r, tenant_id: tenantId }));

    const { data, error } = await supabase
      .from('attendance')
      .upsert(payload, {
        onConflict: 'student_id,attendance_date', // uses unique constraint
        ignoreDuplicates: false,
      })
      .select();

    if (error) throw error;
    return data;
  },

  /**
   * Update an existing attendance record.
   * @param {string} id - Attendance record ID
   * @param {object} updates - Fields to update (status, remarks, etc.)
   * @param {string} tenantId - For RLS enforcement
   * @returns {Promise<object>} Updated record
   */
  updateAttendance: async (id, updates, tenantId) => {
    const { data, error } = await supabase
      .from('attendance')
      .update(updates)
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Delete an attendance record.
   * @param {string} id
   * @param {string} tenantId
   * @returns {Promise<object>} Success status
   */
  deleteAttendance: async (id, tenantId) => {
    const { error } = await supabase
      .from('attendance')
      .delete()
      .eq('id', id)
      .eq('tenant_id', tenantId);

    if (error) throw error;
    return { success: true };
  },

  /**
   * Get daily attendance summary for dashboard.
   * @param {string} tenantId
   * @param {string} date - YYYY-MM-DD
   * @returns {Promise<object>} { present, absent, leave, late, total }
   */
  getDailySummary: async (tenantId, date) => {
    const { data, error } = await supabase
      .from('attendance')
      .select('status')
      .eq('tenant_id', tenantId)
      .eq('attendance_date', date);

    if (error) throw error;

    const summary = {
      present: 0,
      absent: 0,
      leave: 0,
      late: 0,
      total: data.length,
    };

    data.forEach(record => {
      if (record.status === 'Present') summary.present++;
      else if (record.status === 'Absent') summary.absent++;
      else if (record.status === 'Leave') summary.leave++;
      else if (record.status === 'Late') summary.late++;
    });

    return summary;
  },

  /**
   * Get student attendance percentage over a period.
   * @param {string} tenantId
   * @param {string} studentId
   * @param {string} startDate
   * @param {string} endDate
   * @returns {Promise<number>} percentage
   */
  getStudentAttendancePercentage: async (tenantId, studentId, startDate, endDate) => {
    // First get total days (school days) in the period – we would need a calendar table.
    // For simplicity, we'll count the number of attendance records for that student.
    // In a real app, you'd want to count the number of days the student was expected to attend.
    // Here we calculate based on the days we have attendance for.
    const { data, error } = await supabase
      .from('attendance')
      .select('status')
      .eq('tenant_id', tenantId)
      .eq('student_id', studentId)
      .gte('attendance_date', startDate)
      .lte('attendance_date', endDate);

    if (error) throw error;

    if (data.length === 0) return 0;

    const presentCount = data.filter(r => r.status === 'Present' || r.status === 'Late').length;
    return Math.round((presentCount / data.length) * 100);
  },
  /**
 * Get student attendance report for a date range.
 * @param {string} tenantId
 * @param {string} studentId
 * @param {string} startDate - YYYY-MM-DD
 * @param {string} endDate - YYYY-MM-DD
 * @returns {Promise<object>} { totalDays, present, absent, leave, late, percentage }
 */
getStudentReport: async (tenantId, studentId, startDate, endDate) => {
  const { data, error } = await supabase
    .from('attendance')
    .select('status, attendance_date')
    .eq('tenant_id', tenantId)
    .eq('student_id', studentId)
    .gte('attendance_date', startDate)
    .lte('attendance_date', endDate)
    .order('attendance_date', { ascending: true });

  if (error) throw error;

  const totalDays = data.length;
  const present = data.filter(r => r.status === 'Present').length;
  const absent = data.filter(r => r.status === 'Absent').length;
  const leave = data.filter(r => r.status === 'Leave').length;
  const late = data.filter(r => r.status === 'Late').length;
  const percentage = totalDays > 0 ? Math.round((present / totalDays) * 100) : 0;

  return { totalDays, present, absent, leave, late, percentage, records: data };
},

/**
 * Get batch attendance report for a date range.
 * @param {string} tenantId
 * @param {string} batch
 * @param {string} startDate
 * @param {string} endDate
 * @returns {Promise<object>} { totalStudents, present, absent, leave, late, percentage, studentDetails }
 */
getBatchReport: async (tenantId, batch, startDate, endDate) => {
  const { data, error } = await supabase
    .from('attendance')
    .select(`
      status,
      student:student_id (id, name)
    `)
    .eq('tenant_id', tenantId)
    .eq('batch_id', batch)
    .gte('attendance_date', startDate)
    .lte('attendance_date', endDate);

  if (error) throw error;

  // Group by student
  const studentMap = {};
  data.forEach(record => {
    const studentId = record.student.id;
    if (!studentMap[studentId]) {
      studentMap[studentId] = {
        name: record.student.name,
        total: 0,
        present: 0,
        absent: 0,
        leave: 0,
        late: 0,
      };
    }
    studentMap[studentId].total++;
    studentMap[studentId][record.status.toLowerCase()]++; // 'Present' -> 'present'
  });

  const studentDetails = Object.values(studentMap);
  const overall = {
    totalStudents: studentDetails.length,
    present: studentDetails.reduce((acc, s) => acc + s.present, 0),
    absent: studentDetails.reduce((acc, s) => acc + s.absent, 0),
    leave: studentDetails.reduce((acc, s) => acc + s.leave, 0),
    late: studentDetails.reduce((acc, s) => acc + s.late, 0),
    percentage: studentDetails.length > 0
      ? Math.round((studentDetails.reduce((acc, s) => acc + s.present, 0) / (studentDetails.reduce((acc, s) => acc + s.total, 0))) * 100)
      : 0,
  };

  return { ...overall, studentDetails };
},

/**
 * Get daily attendance report (all records for a date, optionally filtered by batch).
 * @param {string} tenantId
 * @param {string} date
 * @param {string|null} batch
 * @returns {Promise<Array>}
 */
getDailyReport: async (tenantId, date, batch = null) => {
  let query = supabase
    .from('attendance')
    .select(`
      id,
      status,
      attendance_date,
      student:student_id (id, name, batch)
    `)
    .eq('tenant_id', tenantId)
    .eq('attendance_date', date);

  if (batch) {
    query = query.eq('batch_id', batch);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
},
};
/**
 * Get monthly summary report (counts per day for a given month).
 * @param {string} tenantId
 * @param {string} month - e.g. '2026-06'
 * @param {string|null} batch
 * @returns {Promise<Array>} Daily aggregates
 */
getMonthlyReport: async (tenantId, month, batch = null) => {
  // Parse month string
  const [year, monthNum] = month.split('-');
  const startDate = new Date(year, monthNum - 1, 1).toISOString().split('T')[0];
  const endDate = new Date(year, monthNum, 0).toISOString().split('T')[0];

  let query = supabase
    .from('attendance')
    .select('attendance_date, status')
    .eq('tenant_id', tenantId)
    .gte('attendance_date', startDate)
    .lte('attendance_date', endDate);

  if (batch) {
    query = query.eq('batch_id', batch);
  }

  const { data, error } = await query;
  if (error) throw error;

  // Group by date
  const dailyMap = {};
  data.forEach(record => {
    const date = record.attendance_date;
    if (!dailyMap[date]) {
      dailyMap[date] = { present: 0, absent: 0, leave: 0, late: 0, total: 0 };
    }
    dailyMap[date][record.status.toLowerCase()]++;
    dailyMap[date].total++;
  });

  // Convert to array and calculate percentage per day
  const result = Object.entries(dailyMap).map(([date, counts]) => ({
    date,
    ...counts,
    percentage: counts.total > 0 ? Math.round((counts.present / counts.total) * 100) : 0,
  })).sort((a, b) => a.date.localeCompare(b.date));

  return result;
}