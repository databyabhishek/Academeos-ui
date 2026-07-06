import { supabase } from '../lib/supabase';

/**
 * Staff Management Service – All Supabase interactions for staff/teachers.
 */
export const staffService = {
  // ============================================================
  // TEACHER CRUD
  // ============================================================

  /**
   * Get all staff members for a tenant with optional filters.
   * @param {string} tenantId
   * @param {object} filters - { designation, employmentStatus, search }
   * @returns {Promise<Array>}
   */
  getTeachers: async (tenantId, filters = {}) => {
    let query = supabase
      .from('staff')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('full_name', { ascending: true });

    if (filters.designation) {
      query = query.eq('designation', filters.designation);
    }
    if (filters.employmentStatus) {
      query = query.eq('employment_status', filters.employmentStatus);
    }
    if (filters.search) {
      query = query.or(`full_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%,employee_code.ilike.%${filters.search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /**
   * Get a single staff member by ID.
   * @param {string} id
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  getTeacher: async (id, tenantId) => {
    const { data, error } = await supabase
      .from('staff')
      .select('*')
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Create a new staff member.
   * @param {object} data - { tenant_id, user_id, employee_code, full_name, email, phone, designation, joining_date, employment_status, qualification, experience, salary, profile_photo }
   * @returns {Promise<object>}
   */
  createTeacher: async (data) => {
    // Validate unique employee_code per tenant
    const { data: existing, error: checkError } = await supabase
      .from('staff')
      .select('id')
      .eq('tenant_id', data.tenant_id)
      .eq('employee_code', data.employee_code)
      .maybeSingle();

    if (checkError) throw checkError;

    if (existing) {
      throw new Error('A staff member with this employee code already exists.');
    }

    // Validate unique email per tenant
    if (data.email) {
      const { data: existingEmail, error: emailError } = await supabase
        .from('staff')
        .select('id')
        .eq('tenant_id', data.tenant_id)
        .eq('email', data.email)
        .maybeSingle();

      if (emailError) throw emailError;

      if (existingEmail) {
        throw new Error('A staff member with this email already exists.');
      }
    }

    const { data: result, error } = await supabase
      .from('staff')
      .insert([data])
      .select()
      .single();

    if (error) throw error;
    return result;
  },

  /**
   * Update an existing staff member.
   * @param {string} id
   * @param {object} updates
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  updateTeacher: async (id, updates, tenantId) => {
    // If updating employee_code, check uniqueness
    if (updates.employee_code) {
      const { data: existing, error: checkError } = await supabase
        .from('staff')
        .select('id')
        .eq('tenant_id', tenantId)
        .eq('employee_code', updates.employee_code)
        .neq('id', id)
        .maybeSingle();

      if (checkError) throw checkError;

      if (existing) {
        throw new Error('Another staff member already has this employee code.');
      }
    }

    // If updating email, check uniqueness
    if (updates.email) {
      const { data: existingEmail, error: emailError } = await supabase
        .from('staff')
        .select('id')
        .eq('tenant_id', tenantId)
        .eq('email', updates.email)
        .neq('id', id)
        .maybeSingle();

      if (emailError) throw emailError;

      if (existingEmail) {
        throw new Error('Another staff member already has this email.');
      }
    }

    const { data, error } = await supabase
      .from('staff')
      .update(updates)
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Delete a staff member.
   * @param {string} id
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  deleteTeacher: async (id, tenantId) => {
    // Check if teacher has any assignments (teacher_subjects)
    const { count, error: countError } = await supabase
      .from('teacher_subjects')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .eq('teacher_id', id);

    if (countError) throw countError;

    if (count > 0) {
      throw new Error('Cannot delete teacher with active subject assignments. Remove assignments first.');
    }

    const { error } = await supabase
      .from('staff')
      .delete()
      .eq('id', id)
      .eq('tenant_id', tenantId);

    if (error) throw error;
    return { success: true };
  },

  // ============================================================
  // SUBJECT ASSIGNMENT
  // ============================================================

  assignSubject: async (data) => {
    // Check for duplicate assignment
    const { data: existing, error: checkError } = await supabase
      .from('teacher_subjects')
      .select('id')
      .eq('tenant_id', data.tenant_id)
      .eq('teacher_id', data.teacher_id)
      .eq('subject_id', data.subject_id)
      .eq('batch_id', data.batch_id)
      .maybeSingle();

    if (checkError) throw checkError;

    if (existing) {
      throw new Error('This subject and batch are already assigned to the teacher.');
    }

    const { data: result, error } = await supabase
      .from('teacher_subjects')
      .insert([data])
      .select()
      .single();

    if (error) throw error;
    return result;
  },

  removeSubject: async (assignmentId, tenantId) => {
    const { error } = await supabase
      .from('teacher_subjects')
      .delete()
      .eq('id', assignmentId)
      .eq('tenant_id', tenantId);

    if (error) throw error;
    return { success: true };
  },

  getTeacherSubjects: async (tenantId, teacherId) => {
    const { data, error } = await supabase
      .from('teacher_subjects')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('teacher_id', teacherId)
      .order('subject_id', { ascending: true });

    if (error) throw error;
    return data;
  },

  // ============================================================
  // BATCH ASSIGNMENT (using teacher_subjects table)
  // ============================================================

  assignBatch: async (data) => {
    return staffService.assignSubject({
      tenant_id: data.tenant_id,
      teacher_id: data.teacher_id,
      subject_id: data.subject_id || 'Batch_Assignment',
      batch_id: data.batch_id,
    });
  },

  removeBatch: async (assignmentId, tenantId) => {
    return staffService.removeSubject(assignmentId, tenantId);
  },

  getTeacherBatches: async (tenantId, teacherId) => {
    const { data, error } = await supabase
      .from('teacher_subjects')
      .select('batch_id, subject_id')
      .eq('tenant_id', tenantId)
      .eq('teacher_id', teacherId)
      .order('batch_id', { ascending: true });

    if (error) throw error;

    const uniqueBatches = [...new Set(data.map(item => item.batch_id))];
    return uniqueBatches.map(batch => ({
      batch_id: batch,
      subjects: data.filter(item => item.batch_id === batch).map(item => item.subject_id),
    }));
  },

  // ============================================================
  // TEACHER ATTENDANCE
  // ============================================================

  markTeacherAttendance: async (data) => {
    const { data: existing, error: checkError } = await supabase
      .from('teacher_attendance')
      .select('id')
      .eq('tenant_id', data.tenant_id)
      .eq('teacher_id', data.teacher_id)
      .eq('attendance_date', data.attendance_date)
      .maybeSingle();

    if (checkError) throw checkError;

    if (existing) {
      throw new Error('Attendance for this teacher on this date already exists. Use update instead.');
    }

    const { data: result, error } = await supabase
      .from('teacher_attendance')
      .insert([data])
      .select()
      .single();

    if (error) throw error;
    return result;
  },

  updateTeacherAttendance: async (id, updates, tenantId) => {
    const { data, error } = await supabase
      .from('teacher_attendance')
      .update(updates)
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  getTeacherAttendanceByDate: async (tenantId, date, teacherId = null) => {
    let query = supabase
      .from('teacher_attendance')
      .select(`
        *,
        teacher:teacher_id (
          id,
          full_name,
          employee_code,
          designation
        ),
        marker:marked_by (
          full_name
        )
      `)
      .eq('tenant_id', tenantId)
      .eq('attendance_date', date)
      .order('created_at', { ascending: true });

    if (teacherId) {
      query = query.eq('teacher_id', teacherId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  getTeacherAttendanceHistory: async (tenantId, teacherId, startDate, endDate) => {
    const { data, error } = await supabase
      .from('teacher_attendance')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('teacher_id', teacherId)
      .gte('attendance_date', startDate)
      .lte('attendance_date', endDate)
      .order('attendance_date', { ascending: true });

    if (error) throw error;
    return data;
  },

  // ============================================================
  // DASHBOARD HELPERS
  // ============================================================

  getTotalTeachers: async (tenantId) => {
    const { count, error } = await supabase
      .from('staff')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .eq('designation', 'Teacher')
      .eq('employment_status', 'Active');

    if (error) throw error;
    return count || 0;
  },

  getPresentTeachersToday: async (tenantId, date) => {
    const { count, error } = await supabase
      .from('teacher_attendance')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .eq('attendance_date', date)
      .eq('status', 'Present');

    if (error) throw error;
    return count || 0;
  },

  getTeacherAttendancePercentage: async (tenantId, startDate, endDate) => {
    const { data: teachers, error: err1 } = await supabase
      .from('staff')
      .select('id')
      .eq('tenant_id', tenantId)
      .eq('designation', 'Teacher')
      .eq('employment_status', 'Active');

    if (err1) throw err1;

    if (teachers.length === 0) return 0;

    const { data: attendance, error: err2 } = await supabase
      .from('teacher_attendance')
      .select('teacher_id, status')
      .eq('tenant_id', tenantId)
      .in('teacher_id', teachers.map(t => t.id))
      .gte('attendance_date', startDate)
      .lte('attendance_date', endDate);

    if (err2) throw err2;

    const days = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1;
    const totalExpected = teachers.length * days;
    const presentCount = attendance.filter(a => a.status === 'Present' || a.status === 'Late').length;

    return totalExpected > 0 ? Math.round((presentCount / totalExpected) * 100) : 0;
  },

  // ============================================================
  // REPORT FUNCTIONS
  // ============================================================

  getTeacherAttendanceReport: async (tenantId, filters = {}) => {
    let teacherQuery = supabase
      .from('staff')
      .select('id, full_name, employee_code, designation')
      .eq('tenant_id', tenantId)
      .eq('designation', 'Teacher')
      .eq('employment_status', 'Active');

    if (filters.designation && filters.designation !== 'all') {
      teacherQuery = teacherQuery.eq('designation', filters.designation);
    }
    if (filters.teacherId) {
      teacherQuery = teacherQuery.eq('id', filters.teacherId);
    }

    const { data: teachers, error: err1 } = await teacherQuery;
    if (err1) throw err1;

    if (teachers.length === 0) return [];

    const startDate = filters.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const endDate = filters.endDate || new Date().toISOString().split('T')[0];

    const { data: attendance, error: err2 } = await supabase
      .from('teacher_attendance')
      .select('teacher_id, status, attendance_date')
      .eq('tenant_id', tenantId)
      .in('teacher_id', teachers.map(t => t.id))
      .gte('attendance_date', startDate)
      .lte('attendance_date', endDate);

    if (err2) throw err2;

    const report = teachers.map(teacher => {
      const records = attendance.filter(a => a.teacher_id === teacher.id);
      const totalDays = records.length;
      const present = records.filter(a => a.status === 'Present').length;
      const absent = records.filter(a => a.status === 'Absent').length;
      const leave = records.filter(a => a.status === 'Leave').length;
      const late = records.filter(a => a.status === 'Late').length;
      const percentage = totalDays > 0 ? Math.round((present / totalDays) * 100) : 0;

      return {
        ...teacher,
        totalDays,
        present,
        absent,
        leave,
        late,
        percentage,
      };
    });

    if (filters.batch) {
      const { data: assignments, error: err3 } = await supabase
        .from('teacher_subjects')
        .select('teacher_id')
        .eq('tenant_id', tenantId)
        .eq('batch_id', filters.batch);

      if (err3) throw err3;

      const teacherIds = new Set(assignments.map(a => a.teacher_id));
      return report.filter(t => teacherIds.has(t.id));
    }

    return report;
  },

  getTeacherWorkloadReport: async (tenantId, teacherId = null) => {
    let teacherQuery = supabase
      .from('staff')
      .select('id, full_name, employee_code, designation')
      .eq('tenant_id', tenantId)
      .eq('designation', 'Teacher')
      .eq('employment_status', 'Active');

    if (teacherId) {
      teacherQuery = teacherQuery.eq('id', teacherId);
    }

    const { data: teachers, error: err1 } = await teacherQuery;
    if (err1) throw err1;

    if (teachers.length === 0) return [];

    const { data: assignments, error: err2 } = await supabase
      .from('teacher_subjects')
      .select('teacher_id, subject_id, batch_id')
      .eq('tenant_id', tenantId)
      .in('teacher_id', teachers.map(t => t.id));

    if (err2) throw err2;

    const { data: students, error: err3 } = await supabase
      .from('students')
      .select('batch')
      .eq('tenant_id', tenantId);

    if (err3) throw err3;

    const batchStudentCount = {};
    students.forEach(s => {
      batchStudentCount[s.batch] = (batchStudentCount[s.batch] || 0) + 1;
    });

    const report = teachers.map(teacher => {
      const teacherAssignments = assignments.filter(a => a.teacher_id === teacher.id);
      const subjects = [...new Set(teacherAssignments.map(a => a.subject_id))];
      const batches = [...new Set(teacherAssignments.map(a => a.batch_id))];

      let totalStudents = 0;
      batches.forEach(b => {
        totalStudents += batchStudentCount[b] || 0;
      });

      const weeklyLoad = teacherAssignments.length;

      return {
        ...teacher,
        subjects,
        batches,
        totalStudents,
        weeklyLoad,
        dailyLoad: Math.round(weeklyLoad / 5),
      };
    });

    return report;
  },

  getSubjectAllocationReport: async (tenantId) => {
    const { data: assignments, error: err1 } = await supabase
      .from('teacher_subjects')
      .select(`
        id,
        subject_id,
        batch_id,
        teacher:teacher_id (id, full_name, employee_code)
      `)
      .eq('tenant_id', tenantId);

    if (err1) throw err1;

    const { data: students, error: err2 } = await supabase
      .from('students')
      .select('batch')
      .eq('tenant_id', tenantId);

    if (err2) throw err2;

    const allBatches = [...new Set(students.map(s => s.batch))];
    const allocationMap = {};
    allBatches.forEach(batch => {
      allocationMap[batch] = { teachers: [] };
    });

    assignments.forEach(a => {
      const batch = a.batch_id;
      if (allocationMap[batch]) {
        allocationMap[batch].teachers.push({
          teacherId: a.teacher.id,
          teacherName: a.teacher.full_name,
          assignmentId: a.id,
          subject: a.subject_id,
        });
      }
    });

    const duplicates = [];
    const unassignedSubjects = [];

    allBatches.forEach(batch => {
      const teachers = allocationMap[batch].teachers;
      if (teachers.length === 0) {
        unassignedSubjects.push(batch);
      } else if (teachers.length > 1) {
        duplicates.push({ batch, teachers });
      }
    });

    return {
      allocations: allocationMap,
      unassignedSubjects,
      duplicates,
    };
  },

  getTeacherPerformanceSummary: async (tenantId, startDate, endDate) => {
    const { data: teachers, error: err1 } = await supabase
      .from('staff')
      .select('id, full_name, employee_code, designation')
      .eq('tenant_id', tenantId)
      .eq('designation', 'Teacher')
      .eq('employment_status', 'Active');

    if (err1) throw err1;

    const { data: attendance, error: err2 } = await supabase
      .from('teacher_attendance')
      .select('teacher_id, status')
      .eq('tenant_id', tenantId)
      .in('teacher_id', teachers.map(t => t.id))
      .gte('attendance_date', startDate)
      .lte('attendance_date', endDate);

    if (err2) throw err2;

    const { data: assignments, error: err3 } = await supabase
      .from('teacher_subjects')
      .select('teacher_id, subject_id, batch_id')
      .eq('tenant_id', tenantId)
      .in('teacher_id', teachers.map(t => t.id));

    if (err3) throw err3;

    const summary = teachers.map(teacher => {
      const teacherAttendance = attendance.filter(a => a.teacher_id === teacher.id);
      const present = teacherAttendance.filter(a => a.status === 'Present').length;
      const total = teacherAttendance.length;
      const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

      const teacherAssignments = assignments.filter(a => a.teacher_id === teacher.id);
      const subjectCount = new Set(teacherAssignments.map(a => a.subject_id)).size;
      const batchCount = new Set(teacherAssignments.map(a => a.batch_id)).size;

      return {
        ...teacher,
        attendancePercentage: percentage,
        subjectCount,
        batchCount,
        assignmentCount: teacherAssignments.length,
      };
    });

    return summary;
  },

  // ============================================================
  // DASHBOARD METRICS
  // ============================================================

  getTeacherDashboardMetrics: async (tenantId, date) => {
    const { count: totalTeachers, error: err1 } = await supabase
      .from('staff')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .eq('designation', 'Teacher')
      .eq('employment_status', 'Active');

    if (err1) throw err1;

    const { data: todayAttendance, error: err2 } = await supabase
      .from('teacher_attendance')
      .select('teacher_id, status')
      .eq('tenant_id', tenantId)
      .eq('attendance_date', date);

    if (err2) throw err2;

    const presentToday = todayAttendance.filter(a => a.status === 'Present').length;
    const absentToday = todayAttendance.filter(a => a.status === 'Absent').length;
    const leaveToday = todayAttendance.filter(a => a.status === 'Leave').length;
    const lateToday = todayAttendance.filter(a => a.status === 'Late').length;

    const monthStart = date.slice(0, 7) + '-01';
    const { count: newTeachers, error: err3 } = await supabase
      .from('staff')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .eq('designation', 'Teacher')
      .gte('created_at', monthStart);

    if (err3) throw err3;

    const { data: recentTeachers, error: err4 } = await supabase
      .from('staff')
      .select('id, full_name, created_at, employee_code')
      .eq('tenant_id', tenantId)
      .eq('designation', 'Teacher')
      .order('created_at', { ascending: false })
      .limit(5);

    if (err4) throw err4;

    const { data: recentAssignments, error: err5 } = await supabase
      .from('teacher_subjects')
      .select(`
        id,
        subject_id,
        batch_id,
        created_at,
        teacher:teacher_id (full_name)
      `)
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false })
      .limit(5);

    if (err5) throw err5;

    const { data: recentAttendance, error: err6 } = await supabase
      .from('teacher_attendance')
      .select(`
        id,
        status,
        attendance_date,
        teacher:teacher_id (full_name)
      `)
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false })
      .limit(5);

    if (err6) throw err6;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);
    const startDateStr = startDate.toISOString().split('T')[0];

    const { data: trend, error: err7 } = await supabase
      .from('teacher_attendance')
      .select('attendance_date, status')
      .eq('tenant_id', tenantId)
      .gte('attendance_date', startDateStr)
      .lte('attendance_date', date);

    if (err7) throw err7;

    const trendMap = {};
    trend.forEach(record => {
      const d = record.attendance_date;
      if (!trendMap[d]) trendMap[d] = { present: 0, absent: 0, leave: 0, late: 0 };
      trendMap[d][record.status.toLowerCase()]++;
    });

    const trendData = Object.entries(trendMap).map(([date, counts]) => ({
      date,
      ...counts,
      total: counts.present + counts.absent + counts.leave + counts.late,
    })).sort((a, b) => a.date.localeCompare(b.date));

    const { data: designationData, error: err8 } = await supabase
      .from('staff')
      .select('designation')
      .eq('tenant_id', tenantId)
      .eq('employment_status', 'Active');

    if (err8) throw err8;

    const designationMap = {};
    designationData.forEach(d => {
      designationMap[d.designation] = (designationMap[d.designation] || 0) + 1;
    });
    const designationChartData = Object.entries(designationMap).map(([name, value]) => ({ name, value }));

    return {
      metrics: {
        totalTeachers: totalTeachers || 0,
        presentToday: presentToday || 0,
        absentToday: absentToday || 0,
        leaveToday: leaveToday || 0,
        lateToday: lateToday || 0,
        newTeachers: newTeachers || 0,
      },
      trendData,
      designationChartData,
      recentActivity: {
        teachers: recentTeachers || [],
        assignments: recentAssignments || [],
        attendance: recentAttendance || [],
      },
    };
  },
};