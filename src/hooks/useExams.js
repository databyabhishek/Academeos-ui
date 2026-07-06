import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { examService } from '../services/examService';
import { useAuthStore } from '../store/authStore';

// Helper to get tenant ID from auth store
const useTenantId = () => {
  const profile = useAuthStore((state) => state.profile);
  return profile?.tenant_id;
};

// ============================================================
// QUERIES: Subjects
// ============================================================

export const useSubjects = (filters = {}) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['subjects', tenantId, filters],
    queryFn: () => examService.getSubjects(tenantId, filters),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useSubject = (id) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['subject', id, tenantId],
    queryFn: () => examService.getSubject(id, tenantId),
    enabled: !!id && !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

// ============================================================
// QUERIES: Exams
// ============================================================

export const useExams = (filters = {}) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['exams', tenantId, filters],
    queryFn: () => examService.getExams(tenantId, filters),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useExam = (id) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['exam', id, tenantId],
    queryFn: () => examService.getExam(id, tenantId),
    enabled: !!id && !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

// ============================================================
// QUERIES: Exam Subjects
// ============================================================

export const useExamSubjects = (examId, batchId = null) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['examSubjects', tenantId, examId, batchId],
    queryFn: () => examService.getExamSubjects(tenantId, examId, batchId),
    enabled: !!tenantId && !!examId,
    staleTime: 5 * 60 * 1000,
  });
};

// ============================================================
// QUERIES: Student Marks
// ============================================================

export const useStudentMarks = (studentId, examId = null) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['studentMarks', tenantId, studentId, examId],
    queryFn: () => examService.getStudentMarks(tenantId, studentId, examId),
    enabled: !!tenantId && !!studentId,
    staleTime: 3 * 60 * 1000,
  });
};

export const useMarksByExam = (examId, batchId = null) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['marksByExam', tenantId, examId, batchId],
    queryFn: () => examService.getMarksByExam(tenantId, examId, batchId),
    enabled: !!tenantId && !!examId,
    staleTime: 3 * 60 * 1000,
  });
};

export const useMarksByBatch = (batchId, examId = null) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['marksByBatch', tenantId, batchId, examId],
    queryFn: () => examService.getMarksByBatch(tenantId, batchId, examId),
    enabled: !!tenantId && !!batchId,
    staleTime: 3 * 60 * 1000,
  });
};

// ============================================================
// QUERIES: Grade Settings
// ============================================================

export const useGradeSettings = () => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['gradeSettings', tenantId],
    queryFn: () => examService.getGradeSettings(tenantId),
    enabled: !!tenantId,
    staleTime: 10 * 60 * 1000,
  });
};

// ============================================================
// QUERIES: Results
// ============================================================

export const useStudentResult = (studentId, examId) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['studentResult', tenantId, studentId, examId],
    queryFn: () => examService.generateStudentResult(tenantId, studentId, examId),
    enabled: !!tenantId && !!studentId && !!examId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useBatchResults = (batchId, examId) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['batchResults', tenantId, batchId, examId],
    queryFn: () => examService.generateBatchResults(tenantId, batchId, examId),
    enabled: !!tenantId && !!batchId && !!examId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useTopPerformers = (examId, limit = 10) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['topPerformers', tenantId, examId, limit],
    queryFn: () => examService.getTopPerformers(tenantId, examId, limit),
    enabled: !!tenantId && !!examId,
    staleTime: 5 * 60 * 1000,
  });
};

// ============================================================
// QUERIES: Dashboard Helpers
// ============================================================

export const useUpcomingExams = (limit = 5) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['upcomingExams', tenantId, limit],
    queryFn: () => examService.getUpcomingExams(tenantId, limit),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useCompletedExams = (limit = 5) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['completedExams', tenantId, limit],
    queryFn: () => examService.getCompletedExams(tenantId, limit),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useAverageClassPerformance = (examId, batchId = null) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['averageClassPerformance', tenantId, examId, batchId],
    queryFn: () => examService.getAverageClassPerformance(tenantId, examId, batchId),
    enabled: !!tenantId && !!examId,
    staleTime: 5 * 60 * 1000,
  });
};

export const usePassPercentage = (examId, batchId = null) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['passPercentage', tenantId, examId, batchId],
    queryFn: () => examService.getPassPercentage(tenantId, examId, batchId),
    enabled: !!tenantId && !!examId,
    staleTime: 5 * 60 * 1000,
  });
};

// ============================================================
// QUERY: Student by ID (NEW)
// ============================================================

export const useStudent = (studentId) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['student', tenantId, studentId],
    queryFn: () => examService.getStudentById(tenantId, studentId),
    enabled: !!tenantId && !!studentId,
    staleTime: 5 * 60 * 1000,
  });
};

// ============================================================
// MUTATIONS: Subjects
// ============================================================

export const useCreateSubject = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (data) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return examService.createSubject({ ...data, tenant_id: tenantId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subjects'] });
    },
  });
};

export const useUpdateSubject = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: ({ id, updates }) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return examService.updateSubject(id, updates, tenantId);
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['subjects'] });
      queryClient.invalidateQueries({ queryKey: ['subject', updated.id] });
    },
  });
};

export const useDeleteSubject = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (id) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return examService.deleteSubject(id, tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subjects'] });
    },
  });
};

// ============================================================
// MUTATIONS: Exams
// ============================================================

export const useCreateExam = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (data) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return examService.createExam({ ...data, tenant_id: tenantId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      queryClient.invalidateQueries({ queryKey: ['upcomingExams'] });
      queryClient.invalidateQueries({ queryKey: ['completedExams'] });
    },
  });
};

export const useUpdateExam = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: ({ id, updates }) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return examService.updateExam(id, updates, tenantId);
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      queryClient.invalidateQueries({ queryKey: ['exam', updated.id] });
      queryClient.invalidateQueries({ queryKey: ['upcomingExams'] });
      queryClient.invalidateQueries({ queryKey: ['completedExams'] });
    },
  });
};

export const useDeleteExam = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (id) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return examService.deleteExam(id, tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      queryClient.invalidateQueries({ queryKey: ['upcomingExams'] });
      queryClient.invalidateQueries({ queryKey: ['completedExams'] });
    },
  });
};

export const usePublishExam = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (id) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return examService.publishExam(id, tenantId);
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      queryClient.invalidateQueries({ queryKey: ['exam', updated.id] });
      queryClient.invalidateQueries({ queryKey: ['upcomingExams'] });
      queryClient.invalidateQueries({ queryKey: ['completedExams'] });
    },
  });
};

export const useArchiveExam = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (id) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return examService.archiveExam(id, tenantId);
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      queryClient.invalidateQueries({ queryKey: ['exam', updated.id] });
      queryClient.invalidateQueries({ queryKey: ['upcomingExams'] });
      queryClient.invalidateQueries({ queryKey: ['completedExams'] });
    },
  });
};

// ============================================================
// MUTATIONS: Exam Subjects
// ============================================================

export const useAssignSubjectToExam = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (data) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return examService.assignSubjectToExam({ ...data, tenant_id: tenantId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['examSubjects'] });
    },
  });
};

export const useRemoveExamSubject = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (id) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return examService.removeExamSubject(id, tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['examSubjects'] });
    },
  });
};

// ============================================================
// MUTATIONS: Student Marks
// ============================================================

export const useSaveStudentMarks = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (data) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return examService.saveStudentMarks({ ...data, tenant_id: tenantId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentMarks'] });
      queryClient.invalidateQueries({ queryKey: ['marksByExam'] });
      queryClient.invalidateQueries({ queryKey: ['marksByBatch'] });
      queryClient.invalidateQueries({ queryKey: ['studentResult'] });
      queryClient.invalidateQueries({ queryKey: ['batchResults'] });
      queryClient.invalidateQueries({ queryKey: ['topPerformers'] });
      queryClient.invalidateQueries({ queryKey: ['averageClassPerformance'] });
      queryClient.invalidateQueries({ queryKey: ['passPercentage'] });
    },
  });
};

export const useUpdateStudentMarks = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: ({ id, updates }) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return examService.updateStudentMarks(id, updates, tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentMarks'] });
      queryClient.invalidateQueries({ queryKey: ['marksByExam'] });
      queryClient.invalidateQueries({ queryKey: ['marksByBatch'] });
      queryClient.invalidateQueries({ queryKey: ['studentResult'] });
      queryClient.invalidateQueries({ queryKey: ['batchResults'] });
      queryClient.invalidateQueries({ queryKey: ['topPerformers'] });
      queryClient.invalidateQueries({ queryKey: ['averageClassPerformance'] });
      queryClient.invalidateQueries({ queryKey: ['passPercentage'] });
    },
  });
};

export const useBulkUploadMarks = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (marksData) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return examService.bulkUploadMarks(tenantId, marksData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentMarks'] });
      queryClient.invalidateQueries({ queryKey: ['marksByExam'] });
      queryClient.invalidateQueries({ queryKey: ['marksByBatch'] });
      queryClient.invalidateQueries({ queryKey: ['studentResult'] });
      queryClient.invalidateQueries({ queryKey: ['batchResults'] });
      queryClient.invalidateQueries({ queryKey: ['topPerformers'] });
      queryClient.invalidateQueries({ queryKey: ['averageClassPerformance'] });
      queryClient.invalidateQueries({ queryKey: ['passPercentage'] });
    },
  });
};

// ============================================================
// MUTATIONS: Grade Settings
// ============================================================

export const useCreateGradeSetting = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (data) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return examService.createGradeSetting({ ...data, tenant_id: tenantId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gradeSettings'] });
    },
  });
};

export const useUpdateGradeSetting = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: ({ id, updates }) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return examService.updateGradeSetting(id, updates, tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gradeSettings'] });
    },
  });
};
// ============================================================
// ADDITIONAL REPORT & DASHBOARD HOOKS
// ============================================================

export const useGradeDistribution = (examId, batchId = null) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['gradeDistribution', tenantId, examId, batchId],
    queryFn: () => examService.getGradeDistribution(tenantId, examId, batchId),
    enabled: !!tenantId && !!examId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useExamRecentActivity = (limit = 10) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['examRecentActivity', tenantId, limit],
    queryFn: () => examService.getExamRecentActivity(tenantId, limit),
    enabled: !!tenantId,
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: true,
  });
};

export const useStudentProgress = (studentId, startDate = null, endDate = null) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['studentProgress', tenantId, studentId, startDate, endDate],
    queryFn: () => examService.getStudentProgress(tenantId, studentId, startDate, endDate),
    enabled: !!tenantId && !!studentId,
    staleTime: 5 * 60 * 1000,
  });
};

export const usePassFailTrend = (batchId, limit = 12) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['passFailTrend', tenantId, batchId, limit],
    queryFn: () => examService.getPassFailTrend(tenantId, batchId, limit),
    enabled: !!tenantId && !!batchId,
    staleTime: 5 * 60 * 1000,
  });
};