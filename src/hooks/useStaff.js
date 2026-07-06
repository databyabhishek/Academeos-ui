import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { staffService } from '../services/staffService';
import { useAuthStore } from '../store/authStore';

// Helper to get tenant ID from auth store
const useTenantId = () => {
  const profile = useAuthStore((state) => state.profile);
  return profile?.tenant_id;
};

// ============================================================
// QUERIES: Teachers
// ============================================================

export const useTeachers = (filters = {}) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['teachers', tenantId, filters],
    queryFn: () => staffService.getTeachers(tenantId, filters),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useTeacher = (id) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['teacher', id, tenantId],
    queryFn: () => staffService.getTeacher(id, tenantId),
    enabled: !!id && !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

// ============================================================
// QUERIES: Subject & Batch Assignments
// ============================================================

export const useTeacherSubjects = (teacherId) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['teacherSubjects', tenantId, teacherId],
    queryFn: () => staffService.getTeacherSubjects(tenantId, teacherId),
    enabled: !!tenantId && !!teacherId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useTeacherBatches = (teacherId) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['teacherBatches', tenantId, teacherId],
    queryFn: () => staffService.getTeacherBatches(tenantId, teacherId),
    enabled: !!tenantId && !!teacherId,
    staleTime: 5 * 60 * 1000,
  });
};

// ============================================================
// QUERIES: Teacher Attendance
// ============================================================

export const useTeacherAttendanceByDate = (date, teacherId = null) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['teacherAttendance', tenantId, date, teacherId],
    queryFn: () => staffService.getTeacherAttendanceByDate(tenantId, date, teacherId),
    enabled: !!tenantId && !!date,
    staleTime: 2 * 60 * 1000,
  });
};

export const useTeacherAttendanceHistory = (teacherId, startDate, endDate) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['teacherAttendanceHistory', tenantId, teacherId, startDate, endDate],
    queryFn: () => staffService.getTeacherAttendanceHistory(tenantId, teacherId, startDate, endDate),
    enabled: !!tenantId && !!teacherId && !!startDate && !!endDate,
    staleTime: 5 * 60 * 1000,
  });
};

// ============================================================
// QUERIES: Dashboard Helpers
// ============================================================

export const useTotalTeachers = () => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['totalTeachers', tenantId],
    queryFn: () => staffService.getTotalTeachers(tenantId),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

export const usePresentTeachersToday = (date) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['presentTeachersToday', tenantId, date],
    queryFn: () => staffService.getPresentTeachersToday(tenantId, date),
    enabled: !!tenantId && !!date,
    staleTime: 2 * 60 * 1000,
  });
};

export const useTeacherAttendancePercentage = (startDate, endDate) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['teacherAttendancePercentage', tenantId, startDate, endDate],
    queryFn: () => staffService.getTeacherAttendancePercentage(tenantId, startDate, endDate),
    enabled: !!tenantId && !!startDate && !!endDate,
    staleTime: 5 * 60 * 1000,
  });
};

// ============================================================
// MUTATIONS: Teacher CRUD
// ============================================================

export const useCreateTeacher = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (data) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return staffService.createTeacher({ ...data, tenant_id: tenantId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      queryClient.invalidateQueries({ queryKey: ['totalTeachers'] });
    },
  });
};

export const useUpdateTeacher = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: ({ id, updates }) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return staffService.updateTeacher(id, updates, tenantId);
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      queryClient.invalidateQueries({ queryKey: ['teacher', updated.id] });
    },
  });
};

export const useDeleteTeacher = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (id) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return staffService.deleteTeacher(id, tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      queryClient.invalidateQueries({ queryKey: ['totalTeachers'] });
    },
  });
};

// ============================================================
// MUTATIONS: Subject Assignment
// ============================================================

export const useAssignSubject = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (data) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return staffService.assignSubject({ ...data, tenant_id: tenantId });
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['teacherSubjects'] });
      queryClient.invalidateQueries({ queryKey: ['teacherBatches'] });
    },
  });
};

export const useRemoveSubject = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (assignmentId) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return staffService.removeSubject(assignmentId, tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacherSubjects'] });
      queryClient.invalidateQueries({ queryKey: ['teacherBatches'] });
    },
  });
};

// ============================================================
// MUTATIONS: Batch Assignment
// ============================================================

export const useAssignBatch = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (data) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return staffService.assignBatch({ ...data, tenant_id: tenantId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacherBatches'] });
      queryClient.invalidateQueries({ queryKey: ['teacherSubjects'] });
    },
  });
};

export const useRemoveBatch = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (assignmentId) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return staffService.removeBatch(assignmentId, tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacherBatches'] });
      queryClient.invalidateQueries({ queryKey: ['teacherSubjects'] });
    },
  });
};

// ============================================================
// MUTATIONS: Teacher Attendance
// ============================================================

export const useMarkTeacherAttendance = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();
  const profile = useAuthStore((state) => state.profile);

  return useMutation({
    mutationFn: (data) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return staffService.markTeacherAttendance({
        ...data,
        tenant_id: tenantId,
        marked_by: profile?.id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacherAttendance'] });
      queryClient.invalidateQueries({ queryKey: ['presentTeachersToday'] });
      queryClient.invalidateQueries({ queryKey: ['teacherAttendancePercentage'] });
    },
  });
};

export const useUpdateTeacherAttendance = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: ({ id, updates }) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return staffService.updateTeacherAttendance(id, updates, tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacherAttendance'] });
      queryClient.invalidateQueries({ queryKey: ['presentTeachersToday'] });
      queryClient.invalidateQueries({ queryKey: ['teacherAttendancePercentage'] });
    },
  });
};
// ============================================================
// REPORT HOOKS
// ============================================================

export const useTeacherAttendanceReport = (filters = {}) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['teacherAttendanceReport', tenantId, filters],
    queryFn: () => staffService.getTeacherAttendanceReport(tenantId, filters),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useTeacherWorkloadReport = (teacherId = null) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['teacherWorkloadReport', tenantId, teacherId],
    queryFn: () => staffService.getTeacherWorkloadReport(tenantId, teacherId),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useSubjectAllocationReport = () => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['subjectAllocationReport', tenantId],
    queryFn: () => staffService.getSubjectAllocationReport(tenantId),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useTeacherPerformanceSummary = (startDate, endDate) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['teacherPerformanceSummary', tenantId, startDate, endDate],
    queryFn: () => staffService.getTeacherPerformanceSummary(tenantId, startDate, endDate),
    enabled: !!tenantId && !!startDate && !!endDate,
    staleTime: 5 * 60 * 1000,
  });
};

// ============================================================
// DASHBOARD HOOKS
// ============================================================

export const useTeacherDashboardMetrics = () => {
  const tenantId = useTenantId();
  const today = new Date().toISOString().split('T')[0];
  return useQuery({
    queryKey: ['teacherDashboardMetrics', tenantId, today],
    queryFn: () => staffService.getTeacherDashboardMetrics(tenantId, today),
    enabled: !!tenantId,
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: true,
  });
};