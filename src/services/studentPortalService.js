import { supabase } from '../lib/supabase';

export const studentPortalService = {
  // ============================================================
  // STUDENT PROFILE
  // ============================================================
  getStudentProfile: async (userId, tenantId) => {
    const { data, error } = await supabase
      .from('students')
      .select('id, name, batch, admission_no, fee_status, attendance, guardian_phone, created_at')
      .eq('user_id', userId)
      .eq('tenant_id', tenantId)
      .single();
    if (error) throw error;
    return data;
  },

  updateStudentProfile: async (studentId, updates, tenantId) => {
    const { data, error } = await supabase
      .from('students')
      .update(updates)
      .eq('id', studentId)
      .eq('tenant_id', tenantId)
      .select('id, name, batch, admission_no, fee_status, attendance, guardian_phone')
      .single();
    if (error) throw error;
    return data;
  },

  // ============================================================
  // ATTENDANCE
  // ============================================================
  getAttendanceHistory: async (studentId, tenantId, filters = {}) => {
    let query = supabase
      .from('attendance')
      .select('id, attendance_date, status, remarks')
      .eq('tenant_id', tenantId)
      .eq('student_id', studentId)
      .order('attendance_date', { ascending: false });
    if (filters.startDate) query = query.gte('attendance_date', filters.startDate);
    if (filters.endDate) query = query.lte('attendance_date', filters.endDate);
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  getAttendancePercentage: async (studentId, tenantId, startDate, endDate) => {
    const { data, error } = await supabase
      .from('attendance')
      .select('status', { count: 'exact' })
      .eq('tenant_id', tenantId)
      .eq('student_id', studentId)
      .gte('attendance_date', startDate)
      .lte('attendance_date', endDate);
    if (error) throw error;
    const total = data.length;
    const present = data.filter(r => r.status === 'Present').length;
    return total > 0 ? Math.round((present / total) * 100) : 0;
  },

  // ============================================================
  // TIMETABLE
  // ============================================================
  getTimetable: async (studentId, tenantId) => {
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('batch')
      .eq('id', studentId)
      .eq('tenant_id', tenantId)
      .single();
    if (studentError) throw studentError;

    const { data, error } = await supabase
      .from('timetable')
      .select(`
        id,
        day_of_week,
        period_number,
        start_time,
        end_time,
        subject:subject_id (subject_name, subject_code),
        teacher:teacher_id (full_name)
      `)
      .eq('tenant_id', tenantId)
      .eq('batch_id', student.batch)
      .order('day_of_week', { ascending: true })
      .order('period_number', { ascending: true });
    if (error) throw error;
    return data;
  },

  // ============================================================
  // SUBJECTS
  // ============================================================
  getSubjects: async (studentId, tenantId) => {
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('batch')
      .eq('id', studentId)
      .eq('tenant_id', tenantId)
      .single();
    if (studentError) throw studentError;

    const { data, error } = await supabase
      .from('teacher_subjects')
      .select('subject:subject_id (id, subject_name, subject_code)')
      .eq('tenant_id', tenantId)
      .eq('batch_id', student.batch);
    if (error) throw error;
    // Deduplicate subjects
    const subjectMap = {};
    data.forEach(item => {
      if (item.subject) {
        subjectMap[item.subject.id] = item.subject;
      }
    });
    return Object.values(subjectMap);
  },

  // ============================================================
  // HOMEWORK
  // ============================================================
  getHomework: async (studentId, tenantId, filters = {}) => {
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('batch')
      .eq('id', studentId)
      .eq('tenant_id', tenantId)
      .single();
    if (studentError) throw studentError;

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
      .eq('batch_id', student.batch)
      .order('assigned_date', { ascending: false });

    if (filters.subjectId) query = query.eq('subject_id', filters.subjectId);
    if (filters.fromDate) query = query.gte('assigned_date', filters.fromDate);
    if (filters.toDate) query = query.lte('assigned_date', filters.toDate);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  submitHomework: async (studentId, tenantId, homeworkId, submissionData) => {
    const { data: existing, error: checkError } = await supabase
      .from('homework_submissions')
      .select('id')
      .eq('tenant_id', tenantId)
      .eq('homework_id', homeworkId)
      .eq('student_id', studentId)
      .maybeSingle();
    if (checkError) throw checkError;
    if (existing) throw new Error('Already submitted.');

    const { data, error } = await supabase
      .from('homework_submissions')
      .insert([{
        tenant_id: tenantId,
        homework_id: homeworkId,
        student_id: studentId,
        submission_text: submissionData.submission_text,
        attachment_url: submissionData.attachment_url,
        submitted_at: new Date().toISOString(),
      }])
      .select('id, submission_text, attachment_url, submitted_at')
      .single();
    if (error) throw error;
    return data;
  },

  // ============================================================
  // EXAMS
  // ============================================================
  getUpcomingExams: async (studentId, tenantId, limit = 5) => {
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('batch')
      .eq('id', studentId)
      .eq('tenant_id', tenantId)
      .single();
    if (studentError) throw studentError;

    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('exams')
      .select('id, exam_name, exam_type, academic_session, start_date, end_date')
      .eq('tenant_id', tenantId)
      .gte('start_date', today)
      .neq('status', 'Completed')
      .order('start_date', { ascending: true })
      .limit(limit);
    if (error) throw error;

    // Filter exams that have subjects for the student's batch
    const examIds = data.map(e => e.id);
    if (examIds.length === 0) return [];
    const { data: examSubjects, error: subError } = await supabase
      .from('exam_subjects')
      .select('exam_id')
      .eq('tenant_id', tenantId)
      .eq('batch_id', student.batch)
      .in('exam_id', examIds);
    if (subError) throw subError;
    const relevantExamIds = new Set(examSubjects.map(es => es.exam_id));
    return data.filter(e => relevantExamIds.has(e.id));
  },

  getExamResults: async (studentId, tenantId, examId = null) => {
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
      .eq('student_id', studentId)
      .order('exam_subject.exam_id', { ascending: false });
    if (examId) {
      query = query.eq('exam_subject.exam_id', examId);
    }
    const { data, error } = await query;
    if (error) throw error;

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

  // ============================================================
  // DOWNLOADS
  // ============================================================
  getReportCards: async (studentId, tenantId) => {
    const { data, error } = await supabase
      .from('student_marks')
      .select('exam_subject:exam_subject_id (exam:exam_id (id, exam_name, academic_session))')
      .eq('tenant_id', tenantId)
      .eq('student_id', studentId);
    if (error) throw error;
    const examMap = {};
    data.forEach(mark => {
      const exam = mark.exam_subject?.exam;
      if (exam && !examMap[exam.id]) {
        examMap[exam.id] = {
          exam_id: exam.id,
          exam_name: exam.exam_name,
          academic_session: exam.academic_session,
        };
      }
    });
    return Object.values(examMap);
  },

  getFeeReceipts: async (studentId, tenantId) => {
    const { data: fees, error: feesError } = await supabase
      .from('student_fees')
      .select('id')
      .eq('tenant_id', tenantId)
      .eq('student_id', studentId);
    if (feesError) throw feesError;
    const feeIds = fees.map(f => f.id);
    if (feeIds.length === 0) return [];

    const { data, error } = await supabase
      .from('fee_payments')
      .select(`
        id,
        payment_date,
        payment_mode,
        amount,
        transaction_reference,
        remarks,
        student_fee:student_fee_id (
          fee_structure:fee_structure_id (fee_name, academic_year)
        )
      `)
      .eq('tenant_id', tenantId)
      .in('student_fee_id', feeIds)
      .order('payment_date', { ascending: false });
    if (error) throw error;
    return data;
  },

  // ============================================================
  // ANNOUNCEMENTS
  // ============================================================
  getAnnouncements: async (studentId, tenantId) => {
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('batch')
      .eq('id', studentId)
      .eq('tenant_id', tenantId)
      .single();
    if (studentError) throw studentError;

    const { data, error } = await supabase
      .from('announcements')
      .select('id, title, content, published_at, announcement_type, target_audience, batch_id')
      .eq('tenant_id', tenantId)
      .eq('is_published', true)
      .or(`target_audience.eq.All,target_audience.eq.Students`)
      .or(`batch_id.eq.${student.batch},batch_id.is.null`)
      .order('published_at', { ascending: false });
    if (error) throw error;
    return data;
  },
};