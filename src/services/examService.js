import { supabase } from '../lib/supabase';

/**
 * Examination Service – All Supabase interactions for exams, subjects, marks, and results.
 */
export const examService = {
  // ============================================================
  // SUBJECT CRUD
  // ============================================================

  /**
   * Get all subjects for a tenant.
   * @param {string} tenantId
   * @param {object} filters - { search }
   * @returns {Promise<Array>}
   */
  getSubjects: async (tenantId, filters = {}) => {
    let query = supabase
      .from('subjects')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('subject_name', { ascending: true });

    if (filters.search) {
      query = query.or(`subject_name.ilike.%${filters.search}%,subject_code.ilike.%${filters.search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /**
   * Get a single subject by ID.
   * @param {string} id
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  getSubject: async (id, tenantId) => {
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Create a new subject.
   * @param {object} data - { tenant_id, subject_code, subject_name, description }
   * @returns {Promise<object>}
   */
  createSubject: async (data) => {
    // Validate unique subject_code per tenant
    const { data: existing, error: checkError } = await supabase
      .from('subjects')
      .select('id')
      .eq('tenant_id', data.tenant_id)
      .eq('subject_code', data.subject_code)
      .maybeSingle();

    if (checkError) throw checkError;

    if (existing) {
      throw new Error('A subject with this code already exists.');
    }

    const { data: result, error } = await supabase
      .from('subjects')
      .insert([data])
      .select()
      .single();

    if (error) throw error;
    return result;
  },

  /**
   * Update an existing subject.
   * @param {string} id
   * @param {object} updates
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  updateSubject: async (id, updates, tenantId) => {
    // If updating subject_code, check uniqueness
    if (updates.subject_code) {
      const { data: existing, error: checkError } = await supabase
        .from('subjects')
        .select('id')
        .eq('tenant_id', tenantId)
        .eq('subject_code', updates.subject_code)
        .neq('id', id)
        .maybeSingle();

      if (checkError) throw checkError;

      if (existing) {
        throw new Error('Another subject with this code already exists.');
      }
    }

    const { data, error } = await supabase
      .from('subjects')
      .update(updates)
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Delete a subject.
   * @param {string} id
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  deleteSubject: async (id, tenantId) => {
    // Check if subject is used in any exam_subjects
    const { count, error: countError } = await supabase
      .from('exam_subjects')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .eq('subject_id', id);

    if (countError) throw countError;

    if (count > 0) {
      throw new Error('Cannot delete subject with existing exam assignments.');
    }

    const { error } = await supabase
      .from('subjects')
      .delete()
      .eq('id', id)
      .eq('tenant_id', tenantId);

    if (error) throw error;
    return { success: true };
  },

  // ============================================================
  // EXAM CRUD
  // ============================================================

  /**
   * Get all exams for a tenant.
   * @param {string} tenantId
   * @param {object} filters - { status, academicSession, search }
   * @returns {Promise<Array>}
   */
  getExams: async (tenantId, filters = {}) => {
    let query = supabase
      .from('exams')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('start_date', { ascending: false });

    if (filters.status) {
      query = query.eq('status', filters.status);
    }
    if (filters.academicSession) {
      query = query.eq('academic_session', filters.academicSession);
    }
    if (filters.search) {
      query = query.ilike('exam_name', `%${filters.search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /**
   * Get a single exam by ID.
   * @param {string} id
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  getExam: async (id, tenantId) => {
    const { data, error } = await supabase
      .from('exams')
      .select('*')
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Create a new exam.
   * @param {object} data - { tenant_id, exam_name, exam_type, academic_session, start_date, end_date, status, description }
   * @returns {Promise<object>}
   */
  createExam: async (data) => {
    // Validate unique exam_name per academic_session
    const { data: existing, error: checkError } = await supabase
      .from('exams')
      .select('id')
      .eq('tenant_id', data.tenant_id)
      .eq('exam_name', data.exam_name)
      .eq('academic_session', data.academic_session)
      .maybeSingle();

    if (checkError) throw checkError;

    if (existing) {
      throw new Error('An exam with this name already exists for this academic session.');
    }

    const { data: result, error } = await supabase
      .from('exams')
      .insert([data])
      .select()
      .single();

    if (error) throw error;
    return result;
  },

  /**
   * Update an existing exam.
   * @param {string} id
   * @param {object} updates
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  updateExam: async (id, updates, tenantId) => {
    // If updating exam_name, check uniqueness
    if (updates.exam_name || updates.academic_session) {
      const { data: existing, error: checkError } = await supabase
        .from('exams')
        .select('id')
        .eq('tenant_id', tenantId)
        .eq('exam_name', updates.exam_name || (await examService.getExam(id, tenantId)).exam_name)
        .eq('academic_session', updates.academic_session || (await examService.getExam(id, tenantId)).academic_session)
        .neq('id', id)
        .maybeSingle();

      if (checkError) throw checkError;

      if (existing) {
        throw new Error('An exam with this name already exists for this academic session.');
      }
    }

    const { data, error } = await supabase
      .from('exams')
      .update(updates)
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Delete an exam.
   * @param {string} id
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  deleteExam: async (id, tenantId) => {
    // Check if exam has subjects assigned
    const { count, error: countError } = await supabase
      .from('exam_subjects')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .eq('exam_id', id);

    if (countError) throw countError;

    if (count > 0) {
      throw new Error('Cannot delete exam with assigned subjects.');
    }

    const { error } = await supabase
      .from('exams')
      .delete()
      .eq('id', id)
      .eq('tenant_id', tenantId);

    if (error) throw error;
    return { success: true };
  },

  /**
   * Publish an exam (update status to Published).
   * @param {string} id
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  publishExam: async (id, tenantId) => {
    const { data, error } = await supabase
      .from('exams')
      .update({ status: 'Published' })
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Archive an exam (update status to Completed).
   * @param {string} id
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  archiveExam: async (id, tenantId) => {
    const { data, error } = await supabase
      .from('exams')
      .update({ status: 'Completed' })
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // ============================================================
  // EXAM SUBJECTS
  // ============================================================

  /**
   * Assign a subject to an exam.
   * @param {object} data - { tenant_id, exam_id, subject_id, batch_id, teacher_id, max_marks, passing_marks }
   * @returns {Promise<object>}
   */
  assignSubjectToExam: async (data) => {
    // Validate duplicate assignment
    const { data: existing, error: checkError } = await supabase
      .from('exam_subjects')
      .select('id')
      .eq('tenant_id', data.tenant_id)
      .eq('exam_id', data.exam_id)
      .eq('subject_id', data.subject_id)
      .eq('batch_id', data.batch_id)
      .maybeSingle();

    if (checkError) throw checkError;

    if (existing) {
      throw new Error('This subject is already assigned to this exam for this batch.');
    }

    const { data: result, error } = await supabase
      .from('exam_subjects')
      .insert([data])
      .select()
      .single();

    if (error) throw error;
    return result;
  },

  /**
   * Update an exam subject.
   * @param {string} id
   * @param {object} updates - { max_marks, passing_marks, teacher_id }
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  updateExamSubject: async (id, updates, tenantId) => {
    const { data, error } = await supabase
      .from('exam_subjects')
      .update(updates)
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Remove a subject from an exam.
   * @param {string} id
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  removeExamSubject: async (id, tenantId) => {
    // Check if marks exist for this exam subject
    const { count, error: countError } = await supabase
      .from('student_marks')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .eq('exam_subject_id', id);

    if (countError) throw countError;

    if (count > 0) {
      throw new Error('Cannot remove subject with existing marks.');
    }

    const { error } = await supabase
      .from('exam_subjects')
      .delete()
      .eq('id', id)
      .eq('tenant_id', tenantId);

    if (error) throw error;
    return { success: true };
  },

  /**
   * Get all subjects for an exam.
   * @param {string} tenantId
   * @param {string} examId
   * @param {string} batchId - optional
   * @returns {Promise<Array>}
   */
  getExamSubjects: async (tenantId, examId, batchId = null) => {
    let query = supabase
      .from('exam_subjects')
      .select(`
        *,
        subject:subject_id (
          id,
          subject_code,
          subject_name
        ),
        teacher:teacher_id (
          id,
          full_name,
          employee_code
        )
      `)
      .eq('tenant_id', tenantId)
      .eq('exam_id', examId)
      .order('subject_id', { ascending: true });

    if (batchId) {
      query = query.eq('batch_id', batchId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  // ============================================================
  // STUDENT MARKS
  // ============================================================

  /**
   * Get marks for a student.
   * @param {string} tenantId
   * @param {string} studentId
   * @param {string} examId - optional
   * @returns {Promise<Array>}
   */
  getStudentMarks: async (tenantId, studentId, examId = null) => {
    let query = supabase
      .from('student_marks')
      .select(`
        *,
        exam_subject:exam_subject_id (
          *,
          subject:subject_id (
            id,
            subject_code,
            subject_name
          ),
          exam:exam_id (
            id,
            exam_name,
            exam_type
          )
        )
      `)
      .eq('tenant_id', tenantId)
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });

    if (examId) {
      query = query.eq('exam_subject.exam_id', examId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /**
   * Get marks for an exam.
   * @param {string} tenantId
   * @param {string} examId
   * @param {string} batchId - optional
   * @returns {Promise<Array>}
   */
  getMarksByExam: async (tenantId, examId, batchId = null) => {
    let query = supabase
      .from('student_marks')
      .select(`
        *,
        student:student_id (
          id,
          name,
          batch
        ),
        exam_subject:exam_subject_id (
          subject:subject_id (
            id,
            subject_code,
            subject_name
          ),
          max_marks,
          passing_marks
        )
      `)
      .eq('tenant_id', tenantId)
      .eq('exam_subject.exam_id', examId)
      .order('student_id', { ascending: true });

    if (batchId) {
      query = query.eq('student.batch', batchId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /**
   * Get marks for a batch.
   * @param {string} tenantId
   * @param {string} batchId
   * @param {string} examId - optional
   * @returns {Promise<Array>}
   */
  getMarksByBatch: async (tenantId, batchId, examId = null) => {
    let query = supabase
      .from('student_marks')
      .select(`
        *,
        student:student_id (
          id,
          name,
          batch
        ),
        exam_subject:exam_subject_id (
          subject:subject_id (
            id,
            subject_code,
            subject_name
          ),
          max_marks,
          passing_marks,
          exam:exam_id (
            id,
            exam_name,
            exam_type
          )
        )
      `)
      .eq('tenant_id', tenantId)
      .eq('student.batch', batchId)
      .order('student_id', { ascending: true });

    if (examId) {
      query = query.eq('exam_subject.exam_id', examId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  /**
   * Save marks for a student.
   * @param {object} data - { tenant_id, exam_subject_id, student_id, marks_obtained, remarks, entered_by }
   * @returns {Promise<object>}
   */
  saveStudentMarks: async (data) => {
    // Validate duplicate marks
    const { data: existing, error: checkError } = await supabase
      .from('student_marks')
      .select('id')
      .eq('tenant_id', data.tenant_id)
      .eq('exam_subject_id', data.exam_subject_id)
      .eq('student_id', data.student_id)
      .maybeSingle();

    if (checkError) throw checkError;

    if (existing) {
      throw new Error('Marks already exist for this student for this subject. Use update instead.');
    }

    // Validate marks not exceeding max_marks
    const { data: examSubject, error: subjectError } = await supabase
      .from('exam_subjects')
      .select('max_marks, passing_marks')
      .eq('id', data.exam_subject_id)
      .eq('tenant_id', data.tenant_id)
      .single();

    if (subjectError) throw subjectError;

    if (data.marks_obtained < 0) {
      throw new Error('Marks cannot be negative.');
    }

    if (data.marks_obtained > examSubject.max_marks) {
      throw new Error(`Marks (${data.marks_obtained}) cannot exceed maximum marks (${examSubject.max_marks}).`);
    }

    // Calculate percentage and grade
    const percentage = (data.marks_obtained / examSubject.max_marks) * 100;

    const { data: result, error } = await supabase
      .from('student_marks')
      .insert([data])
      .select(`
        *,
        exam_subject:exam_subject_id (
          max_marks,
          passing_marks
        )
      `)
      .single();

    if (error) throw error;

    // Add calculated fields to response
    return {
      ...result,
      percentage: Math.round(percentage * 100) / 100,
      passed: data.marks_obtained >= examSubject.passing_marks,
    };
  },

  /**
   * Update student marks.
   * @param {string} id
   * @param {object} updates - { marks_obtained, remarks }
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  updateStudentMarks: async (id, updates, tenantId) => {
    // Validate marks
    if (updates.marks_obtained !== undefined) {
      const { data: existing, error: fetchError } = await supabase
        .from('student_marks')
        .select('exam_subject_id')
        .eq('id', id)
        .eq('tenant_id', tenantId)
        .single();

      if (fetchError) throw fetchError;

      const { data: examSubject, error: subjectError } = await supabase
        .from('exam_subjects')
        .select('max_marks, passing_marks')
        .eq('id', existing.exam_subject_id)
        .eq('tenant_id', tenantId)
        .single();

      if (subjectError) throw subjectError;

      if (updates.marks_obtained < 0) {
        throw new Error('Marks cannot be negative.');
      }

      if (updates.marks_obtained > examSubject.max_marks) {
        throw new Error(`Marks (${updates.marks_obtained}) cannot exceed maximum marks (${examSubject.max_marks}).`);
      }
    }

    const { data, error } = await supabase
      .from('student_marks')
      .update(updates)
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select(`
        *,
        exam_subject:exam_subject_id (
          max_marks,
          passing_marks
        )
      `)
      .single();

    if (error) throw error;

    // Calculate percentage
    const percentage = (data.marks_obtained / data.exam_subject.max_marks) * 100;

    return {
      ...data,
      percentage: Math.round(percentage * 100) / 100,
      passed: data.marks_obtained >= data.exam_subject.passing_marks,
    };
  },

  /**
   * Delete student marks.
   * @param {string} id
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  deleteStudentMarks: async (id, tenantId) => {
    const { error } = await supabase
      .from('student_marks')
      .delete()
      .eq('id', id)
      .eq('tenant_id', tenantId);

    if (error) throw error;
    return { success: true };
  },

  /**
   * Bulk upload marks for multiple students.
   * @param {string} tenantId
   * @param {Array} marksData - Array of { exam_subject_id, student_id, marks_obtained, remarks }
   * @returns {Promise<Array>}
   */
  bulkUploadMarks: async (tenantId, marksData) => {
    const results = [];
    const errors = [];

    for (const data of marksData) {
      try {
        const result = await examService.saveStudentMarks({
          ...data,
          tenant_id: tenantId,
        });
        results.push(result);
      } catch (error) {
        errors.push({
          student_id: data.student_id,
          error: error.message,
        });
      }
    }

    if (errors.length > 0) {
      return {
        success: false,
        results,
        errors,
        message: `${errors.length} records failed to save.`,
      };
    }

    return {
      success: true,
      results,
      errors: [],
      message: `Successfully uploaded ${results.length} marks records.`,
    };
  },

  // ============================================================
  // GRADE SETTINGS
  // ============================================================

  /**
   * Get grade settings for a tenant.
   * @param {string} tenantId
   * @returns {Promise<Array>}
   */
  getGradeSettings: async (tenantId) => {
    const { data, error } = await supabase
      .from('grade_settings')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('min_percentage', { ascending: true });

    if (error) throw error;
    return data;
  },

  /**
   * Create a grade setting.
   * @param {object} data - { tenant_id, grade_name, min_percentage, max_percentage, grade_point, description }
   * @returns {Promise<object>}
   */
  createGradeSetting: async (data) => {
    const { data: result, error } = await supabase
      .from('grade_settings')
      .insert([data])
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new Error('A grade with this name already exists.');
      }
      throw error;
    }
    return result;
  },

  /**
   * Update a grade setting.
   * @param {string} id
   * @param {object} updates
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  updateGradeSetting: async (id, updates, tenantId) => {
    const { data, error } = await supabase
      .from('grade_settings')
      .update(updates)
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Delete a grade setting.
   * @param {string} id
   * @param {string} tenantId
   * @returns {Promise<object>}
   */
  deleteGradeSetting: async (id, tenantId) => {
    const { error } = await supabase
      .from('grade_settings')
      .delete()
      .eq('id', id)
      .eq('tenant_id', tenantId);

    if (error) throw error;
    return { success: true };
  },

  /**
   * Calculate grade based on percentage.
   * @param {string} tenantId
   * @param {number} percentage
   * @returns {Promise<object>} - { grade_name, grade_point }
   */
  calculateGrade: async (tenantId, percentage) => {
    const { data, error } = await supabase
      .from('grade_settings')
      .select('grade_name, grade_point')
      .eq('tenant_id', tenantId)
      .lte('min_percentage', percentage)
      .gte('max_percentage', percentage)
      .maybeSingle();

    if (error) throw error;
    return data || { grade_name: 'N/A', grade_point: 0 };
  },

  /**
   * Calculate percentage from marks.
   * @param {number} marksObtained
   * @param {number} maxMarks
   * @returns {number}
   */
  calculatePercentage: (marksObtained, maxMarks) => {
    if (maxMarks === 0) return 0;
    return Math.round((marksObtained / maxMarks) * 10000) / 100;
  },

  /**
   * Calculate grade point.
   * @param {string} tenantId
   * @param {string} gradeName
   * @returns {Promise<number>}
   */
  calculateGradePoint: async (tenantId, gradeName) => {
    const { data, error } = await supabase
      .from('grade_settings')
      .select('grade_point')
      .eq('tenant_id', tenantId)
      .eq('grade_name', gradeName)
      .maybeSingle();

    if (error) throw error;
    return data?.grade_point || 0;
  },

  // ============================================================
  // RESULT FUNCTIONS
  // ============================================================

  /**
   * Generate student result for an exam.
   * @param {string} tenantId
   * @param {string} studentId
   * @param {string} examId
   * @returns {Promise<object>}
   */
  generateStudentResult: async (tenantId, studentId, examId) => {
    const marks = await examService.getStudentMarks(tenantId, studentId, examId);

    if (marks.length === 0) {
      throw new Error('No marks found for this student in the specified exam.');
    }

    const subjectResults = [];
    let totalMarks = 0;
    let totalMaxMarks = 0;
    let passed = true;
    let subjectsPassed = 0;
    let subjectsFailed = 0;

    for (const mark of marks) {
      const maxMarks = mark.exam_subject?.max_marks || 0;
      const passingMarks = mark.exam_subject?.passing_marks || 0;
      const percentage = examService.calculatePercentage(mark.marks_obtained, maxMarks);
      const isPassed = mark.marks_obtained >= passingMarks;

      if (!isPassed) passed = false;
      if (isPassed) subjectsPassed++;
      else subjectsFailed++;

      totalMarks += mark.marks_obtained;
      totalMaxMarks += maxMarks;

      subjectResults.push({
        subject: mark.exam_subject?.subject?.subject_name || 'Unknown',
        subject_code: mark.exam_subject?.subject?.subject_code || '',
        marks_obtained: mark.marks_obtained,
        max_marks: maxMarks,
        passing_marks: passingMarks,
        percentage,
        grade: mark.grade,
        passed: isPassed,
        remarks: mark.remarks,
      });
    }

    const overallPercentage = totalMaxMarks > 0
      ? Math.round((totalMarks / totalMaxMarks) * 10000) / 100
      : 0;

    const gradeSetting = await examService.calculateGrade(tenantId, overallPercentage);

    return {
      student_id: studentId,
      exam_id: examId,
      exam_name: marks[0]?.exam_subject?.exam?.exam_name || 'Unknown',
      exam_type: marks[0]?.exam_subject?.exam?.exam_type || 'Unknown',
      subjectResults,
      total_marks: totalMarks,
      total_max_marks: totalMaxMarks,
      overall_percentage: overallPercentage,
      overall_grade: gradeSetting?.grade_name || 'N/A',
      grade_point: gradeSetting?.grade_point || 0,
      passed,
      subjects_passed: subjectsPassed,
      subjects_failed: subjectsFailed,
    };
  },

  /**
   * Generate results for an entire batch.
   * @param {string} tenantId
   * @param {string} batchId
   * @param {string} examId
   * @returns {Promise<Array>}
   */
  generateBatchResults: async (tenantId, batchId, examId) => {
    // Get all students in the batch
    const { data: students, error: studentError } = await supabase
      .from('students')
      .select('id, name, batch')
      .eq('tenant_id', tenantId)
      .eq('batch', batchId);

    if (studentError) throw studentError;

    const results = [];
    for (const student of students) {
      try {
        const result = await examService.generateStudentResult(tenantId, student.id, examId);
        results.push({
          ...result,
          student_name: student.name,
          student_batch: student.batch,
        });
      } catch (error) {
        // Skip students with no marks
        continue;
      }
    }

    return results;
  },

  /**
   * Generate class rank for an exam.
   * @param {string} tenantId
   * @param {string} examId
   * @param {string} batchId - optional
   * @returns {Promise<Array>}
   */
  generateClassRank: async (tenantId, examId, batchId = null) => {
    let query = supabase
      .from('student_marks')
      .select(`
        student_id,
        marks_obtained,
        exam_subject:exam_subject_id (
          max_marks,
          passing_marks,
          subject:subject_id (
            subject_name
          )
        )
      `)
      .eq('tenant_id', tenantId)
      .eq('exam_subject.exam_id', examId);

    if (batchId) {
      // First get students in the batch, then filter marks
      const { data: students } = await supabase
        .from('students')
        .select('id')
        .eq('tenant_id', tenantId)
        .eq('batch', batchId);

      const studentIds = students.map(s => s.id);
      query = query.in('student_id', studentIds);
    }

    const { data: marks, error } = await query;
    if (error) throw error;

    // Group by student and calculate totals
    const studentMap = {};
    marks.forEach(mark => {
      if (!studentMap[mark.student_id]) {
        studentMap[mark.student_id] = {
          total_marks: 0,
          total_max_marks: 0,
          subjects: [],
        };
      }
      studentMap[mark.student_id].total_marks += mark.marks_obtained || 0;
      studentMap[mark.student_id].total_max_marks += mark.exam_subject?.max_marks || 0;
      studentMap[mark.student_id].subjects.push({
        subject: mark.exam_subject?.subject?.subject_name || 'Unknown',
        marks: mark.marks_obtained || 0,
        max_marks: mark.exam_subject?.max_marks || 0,
      });
    });

    // Calculate percentages and rank
    const rankedStudents = Object.entries(studentMap).map(([studentId, data]) => {
      const percentage = data.total_max_marks > 0
        ? Math.round((data.total_marks / data.total_max_marks) * 10000) / 100
        : 0;
      return {
        student_id: studentId,
        total_marks: data.total_marks,
        total_max_marks: data.total_max_marks,
        percentage,
        subjects: data.subjects,
      };
    }).sort((a, b) => b.percentage - a.percentage);

    // Add rank
    return rankedStudents.map((student, index) => ({
      ...student,
      rank: index + 1,
    }));
  },

  /**
   * Get top performers for an exam.
   * @param {string} tenantId
   * @param {string} examId
   * @param {number} limit - default 10
   * @returns {Promise<Array>}
   */
  getTopPerformers: async (tenantId, examId, limit = 10) => {
    const ranked = await examService.generateClassRank(tenantId, examId);
    return ranked.slice(0, limit);
  },

  // ============================================================
  // DASHBOARD HELPERS
  // ============================================================

  /**
   * Get upcoming exams.
   * @param {string} tenantId
   * @param {number} limit - default 5
   * @returns {Promise<Array>}
   */
  getUpcomingExams: async (tenantId, limit = 5) => {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('exams')
      .select('*')
      .eq('tenant_id', tenantId)
      .gte('start_date', today)
      .not('status', 'eq', 'Completed')
      .order('start_date', { ascending: true })
      .limit(limit);

    if (error) throw error;
    return data;
  },

  /**
   * Get completed exams.
   * @param {string} tenantId
   * @param {number} limit - default 5
   * @returns {Promise<Array>}
   */
  getCompletedExams: async (tenantId, limit = 5) => {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('exams')
      .select('*')
      .eq('tenant_id', tenantId)
      .lt('end_date', today)
      .eq('status', 'Completed')
      .order('end_date', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data;
  },

  /**
   * Get average class performance for an exam.
   * @param {string} tenantId
   * @param {string} examId
   * @param {string} batchId - optional
   * @returns {Promise<object>}
   */
  getAverageClassPerformance: async (tenantId, examId, batchId = null) => {
    const marks = await examService.getMarksByExam(tenantId, examId, batchId);

    if (marks.length === 0) {
      return {
        average_percentage: 0,
        total_students: 0,
        passed: 0,
        failed: 0,
        pass_percentage: 0,
      };
    }

    // Group by student
    const studentMap = {};
    marks.forEach(mark => {
      if (!studentMap[mark.student_id]) {
        studentMap[mark.student_id] = {
          total_marks: 0,
          total_max_marks: 0,
          passed: true,
        };
      }
      const maxMarks = mark.exam_subject?.max_marks || 0;
      const passingMarks = mark.exam_subject?.passing_marks || 0;
      studentMap[mark.student_id].total_marks += mark.marks_obtained || 0;
      studentMap[mark.student_id].total_max_marks += maxMarks;
      if ((mark.marks_obtained || 0) < passingMarks) {
        studentMap[mark.student_id].passed = false;
      }
    });

    const students = Object.values(studentMap);
    const totalStudents = students.length;
    const passedStudents = students.filter(s => s.passed).length;
    const totalPercentage = students.reduce((sum, s) => {
      const pct = s.total_max_marks > 0
        ? (s.total_marks / s.total_max_marks) * 100
        : 0;
      return sum + pct;
    }, 0);

    return {
      average_percentage: totalStudents > 0 ? Math.round((totalPercentage / totalStudents) * 100) / 100 : 0,
      total_students: totalStudents,
      passed: passedStudents,
      failed: totalStudents - passedStudents,
      pass_percentage: totalStudents > 0 ? Math.round((passedStudents / totalStudents) * 10000) / 100 : 0,
    };
  },

  /**
   * Get pass percentage for an exam.
   * @param {string} tenantId
   * @param {string} examId
   * @param {string} batchId - optional
   * @returns {Promise<number>}
   */
  getPassPercentage: async (tenantId, examId, batchId = null) => {
    const performance = await examService.getAverageClassPerformance(tenantId, examId, batchId);
    return performance.pass_percentage;
  },
    // ============================================================
  // HELPER: Get Student by ID
  // ============================================================

  /**
   * Get a student by ID (for report cards and results).
   * @param {string} tenantId
   * @param {string} studentId
   * @returns {Promise<object>}
   */
  getStudentById: async (tenantId, studentId) => {
    const { data, error } = await supabase
      .from('students')
      .select('id, name, batch, admission_no, guardian_phone')
      .eq('tenant_id', tenantId)
      .eq('id', studentId)
      .single();

    if (error) throw error;
    return data;
  },
    // ============================================================
  // REPORT & DASHBOARD FUNCTIONS (Added)
  // ============================================================

  /**
   * Get grade distribution for an exam (counts of each grade).
   * @param {string} tenantId
   * @param {string} examId
   * @param {string} batchId - optional
   * @returns {Promise<Array>} [{ grade, count }]
   */
  getGradeDistribution: async (tenantId, examId, batchId = null) => {
    let query = supabase
      .from('student_marks')
      .select('grade')
      .eq('tenant_id', tenantId)
      .eq('exam_subject.exam_id', examId);

    if (batchId) {
      // first get student ids in batch
      const { data: students } = await supabase
        .from('students')
        .select('id')
        .eq('tenant_id', tenantId)
        .eq('batch', batchId);
      const studentIds = students.map(s => s.id);
      query = query.in('student_id', studentIds);
    }

    const { data, error } = await query;
    if (error) throw error;

    const gradeCounts = {};
    data.forEach(record => {
      const grade = record.grade || 'N/A';
      gradeCounts[grade] = (gradeCounts[grade] || 0) + 1;
    });

    return Object.entries(gradeCounts).map(([grade, count]) => ({ grade, count }));
  },

  /**
   * Get recent exam activity (latest exams, marks entries, result publications).
   * @param {string} tenantId
   * @param {number} limit - default 10
   * @returns {Promise<Array>}
   */
  getExamRecentActivity: async (tenantId, limit = 10) => {
    // We'll combine different activities: newly created exams, marks entries, result publications.
    // Use the exams table for creation, and student_marks for entries.
    // For simplicity, we'll fetch latest exams and marks updates.

    const { data: exams, error: err1 } = await supabase
      .from('exams')
      .select('id, exam_name, created_at, status')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (err1) throw err1;

    const { data: marks, error: err2 } = await supabase
      .from('student_marks')
      .select('id, created_at, exam_subject:exam_subject_id(exam:exam_id(exam_name))')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (err2) throw err2;

    // Format activity
    const activity = [];

    exams.forEach(e => {
      activity.push({
        id: e.id,
        type: 'exam_created',
        title: `Exam "${e.exam_name}" created`,
        status: e.status,
        time: e.created_at,
      });
    });

    marks.forEach(m => {
      activity.push({
        id: m.id,
        type: 'marks_entered',
        title: `Marks entered for ${m.exam_subject?.exam?.exam_name || 'exam'}`,
        time: m.created_at,
      });
    });

    // Sort by time descending and limit
    activity.sort((a, b) => new Date(b.time) - new Date(a.time));
    return activity.slice(0, limit);
  },

  /**
   * Get student progress over time (exam-wise percentages).
   * @param {string} tenantId
   * @param {string} studentId
   * @param {string} startDate - optional
   * @param {string} endDate - optional
   * @returns {Promise<Array>} [{ exam_name, percentage, grade }]
   */
  getStudentProgress: async (tenantId, studentId, startDate = null, endDate = null) => {
    const { data, error } = await supabase
      .from('student_marks')
      .select(`
        exam_subject:exam_subject_id (
          exam:exam_id (exam_name, start_date, end_date)
        ),
        marks_obtained,
        grade
      `)
      .eq('tenant_id', tenantId)
      .eq('student_id', studentId);

    if (error) throw error;

    // Group by exam
    const examMap = {};
    data.forEach(record => {
      const examName = record.exam_subject?.exam?.exam_name || 'Unknown';
      const startDate = record.exam_subject?.exam?.start_date;
      const endDate = record.exam_subject?.exam?.end_date;
      if (!examMap[examName]) {
        examMap[examName] = {
          exam_name: examName,
          start_date: startDate,
          end_date: endDate,
          total_marks: 0,
          total_max_marks: 0,
          grades: [],
        };
      }
      // We don't have max marks in this query; we'll just store marks and grades.
      // For percentage, we need max marks – we could join exam_subjects.
      // To keep it simple, we'll store marks and assume we can compute average.
      // We'll store each subject's marks in an array.
    });

    // Since we don't have max marks here, we'll return a simpler structure:
    // For each exam, we'll compute average marks percentage if we have max.
    // We'll refactor to compute properly: fetch exam_subjects for each exam.
    // For now, return all marks with exam info.
    // Better: use the generateStudentResult which gives full summary.
    // We'll call generateStudentResult for each exam for this student.
    // That's heavy; better to use a single query with aggregation.
    // We'll use a more efficient query.
    // Let's fetch all marks for the student with exam_subject info.
    const { data: detailed, error: err2 } = await supabase
      .from('student_marks')
      .select(`
        marks_obtained,
        exam_subject:exam_subject_id (
          max_marks,
          subject:subject_id (subject_name),
          exam:exam_id (exam_name, start_date, end_date)
        )
      `)
      .eq('tenant_id', tenantId)
      .eq('student_id', studentId)
      .gte('exam_subject.exam.start_date', startDate || '1900-01-01')
      .lte('exam_subject.exam.end_date', endDate || '2100-12-31');

    if (err2) throw err2;

    // Group by exam
    const examMap2 = {};
    detailed.forEach(record => {
      const exam = record.exam_subject?.exam;
      const examName = exam?.exam_name || 'Unknown';
      if (!examMap2[examName]) {
        examMap2[examName] = {
          exam_name: examName,
          start_date: exam?.start_date,
          end_date: exam?.end_date,
          total_marks: 0,
          total_max_marks: 0,
          subject_count: 0,
        };
      }
      examMap2[examName].total_marks += record.marks_obtained || 0;
      examMap2[examName].total_max_marks += record.exam_subject?.max_marks || 0;
      examMap2[examName].subject_count += 1;
    });

    // Compute percentage per exam
    return Object.values(examMap2).map(exam => ({
      exam_name: exam.exam_name,
      percentage: exam.total_max_marks > 0 ? Math.round((exam.total_marks / exam.total_max_marks) * 10000) / 100 : 0,
      total_marks: exam.total_marks,
      total_max_marks: exam.total_max_marks,
      subject_count: exam.subject_count,
      date: exam.start_date,
    })).sort((a, b) => new Date(a.date) - new Date(b.date));
  },

  /**
   * Get pass vs fail trend for a batch over exams.
   * @param {string} tenantId
   * @param {string} batchId
   * @param {number} limit - number of exams to include
   * @returns {Promise<Array>} [{ exam_name, passed, failed }]
   */
  getPassFailTrend: async (tenantId, batchId, limit = 12) => {
    // Get all completed exams for the batch
    const { data: exams, error: err1 } = await supabase
      .from('exams')
      .select('id, exam_name')
      .eq('tenant_id', tenantId)
      .eq('status', 'Completed')
      .order('end_date', { ascending: false })
      .limit(limit);

    if (err1) throw err1;

    const results = [];
    for (const exam of exams) {
      const performance = await examService.getAverageClassPerformance(tenantId, exam.id, batchId);
      results.push({
        exam_name: exam.exam_name,
        passed: performance.passed || 0,
        failed: performance.failed || 0,
      });
    }
    return results.reverse(); // ascending order
  },
};