import { supabase } from '../lib/supabase';

export const dashboardService = {
  /**
   * Get core dashboard metrics for a tenant.
   * @param {string} tenantId
   * @param {string} today - YYYY-MM-DD
   * @returns {Promise<object>} { totalStudents, newStudents, presentToday, absentToday, leaveToday, lateToday, attendancePercent }
   */
  getMetrics: async (tenantId, today) => {
    // 1. Total students
    const { count: totalStudents, error: err1 } = await supabase
      .from('students')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', tenantId);

    if (err1) throw err1;

    // 2. New students this month
    const monthStart = today.slice(0, 7) + '-01';
    const { count: newStudents, error: err2 } = await supabase
      .from('students')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .gte('created_at', monthStart);

    if (err2) throw err2;

    // 3. Today's attendance counts
    const { data: attendance, error: err3 } = await supabase
      .from('attendance')
      .select('status')
      .eq('tenant_id', tenantId)
      .eq('attendance_date', today);

    if (err3) throw err3;

    const presentToday = attendance.filter(a => a.status === 'Present').length;
    const absentToday = attendance.filter(a => a.status === 'Absent').length;
    const leaveToday = attendance.filter(a => a.status === 'Leave').length;
    const lateToday = attendance.filter(a => a.status === 'Late').length;
    const totalToday = attendance.length;
    const attendancePercent = totalToday > 0 ? Math.round((presentToday / totalToday) * 100) : 0;

    return {
      totalStudents,
      newStudents,
      presentToday,
      absentToday,
      leaveToday,
      lateToday,
      attendancePercent,
    };
  },

  /**
   * Get attendance trend for the last N days (up to 30).
   * @param {string} tenantId
   * @param {number} days - 30 by default
   * @returns {Promise<Array>} [{ date, present, absent, leave, late, total }]
   */
  getAttendanceTrend: async (tenantId, days = 30) => {
    const endDate = new Date().toISOString().split('T')[0];
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    const startDateStr = startDate.toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('attendance')
      .select('attendance_date, status')
      .eq('tenant_id', tenantId)
      .gte('attendance_date', startDateStr)
      .lte('attendance_date', endDate)
      .order('attendance_date', { ascending: true });

    if (error) throw error;

    // Group by date
    const map = {};
    data.forEach(record => {
      const date = record.attendance_date;
      if (!map[date]) {
        map[date] = { date, present: 0, absent: 0, leave: 0, late: 0, total: 0 };
      }
      map[date][record.status.toLowerCase()]++;
      map[date].total++;
    });

    // Convert to array and fill missing dates with zeros
    const result = [];
    const current = new Date(startDateStr);
    const end = new Date(endDate);
    while (current <= end) {
      const dateStr = current.toISOString().split('T')[0];
      if (map[dateStr]) {
        result.push(map[dateStr]);
      } else {
        result.push({ date: dateStr, present: 0, absent: 0, leave: 0, late: 0, total: 0 });
      }
      current.setDate(current.getDate() + 1);
    }

    return result;
  },

  /**
   * Get recent activity (last 5 students + last 5 attendance records).
   * @param {string} tenantId
   * @param {number} limit - 5 each
   * @returns {Promise<object>} { recentStudents, recentAttendance }
   */
  getRecentActivity: async (tenantId, limit = 5) => {
    // Recent students (by created_at)
    const { data: recentStudents, error: err1 } = await supabase
      .from('students')
      .select('id, name, batch, created_at')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (err1) throw err1;

    // Recent attendance (by created_at) with student name
    const { data: recentAttendance, error: err2 } = await supabase
      .from('attendance')
      .select(`
        id,
        status,
        attendance_date,
        student:student_id (id, name)
      `)
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (err2) throw err2;

    return {
      recentStudents: recentStudents || [],
      recentAttendance: recentAttendance || [],
    };
  },
};