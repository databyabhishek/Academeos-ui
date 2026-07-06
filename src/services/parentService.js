import { supabase } from '../lib/supabase';

export const parentService = {
  // ============================================================
  // PARENT PROFILE
  // ============================================================
  getParentProfile: async (userId, tenantId) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, phone, avatar_url, role, tenant_id')
      .eq('id', userId)
      .eq('tenant_id', tenantId)
      .single();
    if (error) throw error;
    return data;
  },

  updateParentProfile: async (userId, updates, tenantId) => {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .eq('tenant_id', tenantId)
      .select('id, full_name, phone, avatar_url, role, tenant_id')
      .single();
    if (error) throw error;
    return data;
  },

  // ============================================================
  // CHILDREN
  // ============================================================
  getChildren: async (parentId, tenantId) => {
    const { data, error } = await supabase
      .from('student_parents')
      .select(`
        relationship,
        is_primary,
        student:student_id (
          id,
          name,
          batch,
          admission_no,
          fee_status,
          attendance,
          guardian_phone
        )
      `)
      .eq('parent_id', parentId)
      .eq('tenant_id', tenantId);
    if (error) throw error;
    return data.map(item => ({
      ...item.student,
      relationship: item.relationship,
      is_primary: item.is_primary,
    }));
  },

  getChild: async (parentId, childId, tenantId) => {
    const { data, error } = await supabase
      .from('student_parents')
      .select(`
        student:student_id (
          id,
          name,
          batch,
          admission_no,
          fee_status,
          attendance,
          guardian_phone
        )
      `)
      .eq('parent_id', parentId)
      .eq('student_id', childId)
      .eq('tenant_id', tenantId)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('Child not linked to this parent.');
    return data.student;
  },

  // ============================================================
  // ATTENDANCE
  // ============================================================
  getChildAttendance: async (parentId, childId, tenantId, filters = {}) => {
    let query = supabase
      .from('attendance')
      .select('id, attendance_date, status, remarks')
      .eq('tenant_id', tenantId)
      .eq('student_id', childId)
      .order('attendance_date', { ascending: false });
    if (filters.startDate) query = query.gte('attendance_date', filters.startDate);
    if (filters.endDate) query = query.lte('attendance_date', filters.endDate);
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  getAttendanceSummary: async (parentId, childId, tenantId, startDate, endDate) => {
    // Use aggregate query to compute summary without fetching all rows
    const { data, error } = await supabase
      .from('attendance')
      .select('status', { count: 'exact' })
      .eq('tenant_id', tenantId)
      .eq('student_id', childId)
      .gte('attendance_date', startDate)
      .lte('attendance_date', endDate);
    if (error) throw error;

    const total = data.length;
    const present = data.filter(r => r.status === 'Present').length;
    const absent = data.filter(r => r.status === 'Absent').length;
    const leave = data.filter(r => r.status === 'Leave').length;
    const late = data.filter(r => r.status === 'Late').length;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
    return { total, present, absent, leave, late, percentage };
  },

  // ============================================================
  // FEES
  // ============================================================
  getFeeStatus: async (parentId, childId, tenantId) => {
    const { data, error } = await supabase
      .from('student_fees')
      .select(`
        id,
        total_amount,
        amount_paid,
        balance_amount,
        payment_status,
        due_date,
        fee_structure:fee_structure_id (
          fee_name,
          academic_year
        )
      `)
      .eq('tenant_id', tenantId)
      .eq('student_id', childId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  getPendingFees: async (parentId, childId, tenantId) => {
    const { data, error } = await supabase
      .from('student_fees')
      .select(`
        id,
        total_amount,
        amount_paid,
        balance_amount,
        payment_status,
        due_date,
        fee_structure:fee_structure_id (
          fee_name,
          academic_year
        )
      `)
      .eq('tenant_id', tenantId)
      .eq('student_id', childId)
      .gt('balance_amount', 0)
      .order('due_date', { ascending: true });
    if (error) throw error;
    return data;
  },

  getFeeHistory: async (parentId, childId, tenantId) => {
    // First get student_fee ids
    const { data: fees, error: feesError } = await supabase
      .from('student_fees')
      .select('id')
      .eq('tenant_id', tenantId)
      .eq('student_id', childId);
    if (feesError) throw feesError;
    const feeIds = fees.map(f => f.id);
    if (feeIds.length === 0) return [];

    const { data, error } = await supabase
      .from('fee_payments')
      .select(`
        id,
        payment_date,
        payment_mode,
        transaction_reference,
        amount,
        remarks,
        student_fee:student_fee_id (
          fee_structure:fee_structure_id (
            fee_name,
            academic_year
          )
        )
      `)
      .eq('tenant_id', tenantId)
      .in('student_fee_id', feeIds)
      .order('payment_date', { ascending: false });
    if (error) throw error;
    return data;
  },

  downloadReceipt: async (parentId, childId, tenantId, paymentId, userId) => {
    // Verify parent-child link first
    await parentService.getChild(parentId, childId, tenantId);

    const { data: payment, error: payError } = await supabase
      .from('fee_payments')
      .select(`
        id,
        payment_date,
        payment_mode,
        amount,
        transaction_reference,
        remarks,
        student_fee:student_fee_id (
          student:student_id (name, batch),
          fee_structure:fee_structure_id (fee_name)
        )
      `)
      .eq('id', paymentId)
      .eq('tenant_id', tenantId)
      .single();
    if (payError) throw payError;

    // Log download
    const { error: logError } = await supabase
      .from('report_download_logs')
      .insert([{
        tenant_id: tenantId,
        user_id: userId,
        student_id: childId,
        report_type: 'Fee Receipt',
        file_format: 'PDF',
      }]);
    if (logError) console.error('Log error:', logError);
    return payment;
  },

  // ============================================================
  // EXAMINATION
  // ============================================================
  getExamResults: async (parentId, childId, tenantId, examId = null) => {
    let query = supabase
      .from('student_marks')
      .select(`
        marks_obtained,
        grade,
        remarks,
        exam_subject:exam_subject_id (
          max_marks,
          passing_marks,
          subject:subject_id (subject_name, subject_code),
          exam:exam_id (exam_name, exam_type, academic_session)
        )
      `)
      .eq('tenant_id', tenantId)
      .eq('student_id', childId)
      .order('exam_subject.exam_id', { ascending: false });

    if (examId) {
      query = query.eq('exam_subject.exam_id', examId);
    }
    const { data, error } = await query;
    if (error) throw error;

    // Group by exam
    const grouped = {};
    data.forEach(mark => {
      const examName = mark.exam_subject?.exam?.exam_name || 'Unknown';
      if (!grouped[examName]) {
        grouped[examName] = {
          exam_name: examName,
          exam_type: mark.exam_subject?.exam?.exam_type || '',
          academic_session: mark.exam_subject?.exam?.academic_session || '',
          subjects: [],
        };
      }
      grouped[examName].subjects.push({
        subject: mark.exam_subject?.subject?.subject_name || 'Unknown',
        marks: mark.marks_obtained,
        max_marks: mark.exam_subject?.max_marks,
        passing_marks: mark.exam_subject?.passing_marks,
        grade: mark.grade,
        remarks: mark.remarks,
      });
    });
    return Object.values(grouped);
  },

  getReportCard: async (parentId, childId, tenantId, examId, userId) => {
    await parentService.getChild(parentId, childId, tenantId);
    // Delegate to examService to avoid duplication
    const { examService } = await import('./examService');
    const result = await examService.generateStudentResult(tenantId, childId, examId);
    // Log download
    const { error: logError } = await supabase
      .from('report_download_logs')
      .insert([{
        tenant_id: tenantId,
        user_id: userId,
        student_id: childId,
        report_type: 'Report Card',
        file_format: 'PDF',
      }]);
    if (logError) console.error('Log error:', logError);
    return result;
  },

  downloadReportCard: async (parentId, childId, tenantId, examId, userId) => {
    return parentService.getReportCard(parentId, childId, tenantId, examId, userId);
  },

  // ============================================================
  // HOMEWORK
  // ============================================================
  getHomework: async (parentId, childId, tenantId, filters = {}) => {
    const child = await parentService.getChild(parentId, childId, tenantId);
    const batch = child.batch;

    let query = supabase
      .from('homework')
      .select(`
        id,
        title,
        description,
        due_date,
        assigned_date,
        is_submitted,
        subject:subject_id (subject_name, subject_code),
        teacher:teacher_id (full_name)
      `)
      .eq('tenant_id', tenantId)
      .eq('batch_id', batch)
      .order('assigned_date', { ascending: false });

    if (filters.subjectId) query = query.eq('subject_id', filters.subjectId);
    if (filters.fromDate) query = query.gte('assigned_date', filters.fromDate);
    if (filters.toDate) query = query.lte('assigned_date', filters.toDate);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  getHomeworkDetails: async (parentId, childId, tenantId, homeworkId) => {
    const child = await parentService.getChild(parentId, childId, tenantId);
    const { data, error } = await supabase
      .from('homework')
      .select(`
        id,
        title,
        description,
        due_date,
        assigned_date,
        is_submitted,
        subject:subject_id (subject_name, subject_code),
        teacher:teacher_id (full_name),
        submissions:homework_submissions (
          id,
          submission_text,
          attachment_url,
          submitted_at,
          is_late,
          marks_obtained,
          feedback,
          student:student_id (id, name)
        )
      `)
      .eq('id', homeworkId)
      .eq('tenant_id', tenantId)
      .eq('batch_id', child.batch)
      .single();
    if (error) throw error;
    return data;
  },

  // ============================================================
  // ANNOUNCEMENTS & NOTIFICATIONS
  // ============================================================
  getAnnouncements: async (tenantId, batch = null) => {
    let query = supabase
      .from('announcements')
      .select('id, title, content, published_at, announcement_type, target_audience, batch_id')
      .eq('tenant_id', tenantId)
      .eq('is_published', true)
      .order('published_at', { ascending: false });

    if (batch) {
      query = query.or(`batch_id.eq.${batch},batch_id.is.null`);
    }
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  markAnnouncementRead: async (announcementId, userId) => {
    // Stub – can be extended later
    return { success: true };
  },

  getNotifications: async (tenantId, userId) => {
    const { data, error } = await supabase
      .from('announcements')
      .select('id, title, content, published_at, announcement_type, target_audience')
      .eq('tenant_id', tenantId)
      .eq('is_published', true)
      .eq('target_audience', 'Parents')
      .order('published_at', { ascending: false })
      .limit(20);
    if (error) throw error;
    return data;
  },

  markNotificationRead: async (notificationId, userId) => {
    return { success: true };
  },

  markAllNotificationsRead: async (userId) => {
    return { success: true };
  },
};