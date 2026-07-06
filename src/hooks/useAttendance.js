import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { attendanceService } from '../services/attendanceService';
import { useAuthStore } from '../store/authStore';

// Helper to get tenant ID from auth store
const useTenantId = () => {
  const profile = useAuthStore((state) => state.profile);
  return profile?.tenant_id;
};

// ---------- QUERY: Get all attendance (with filters) ----------
export const useAttendance = (filters = {}) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['attendance', tenantId, filters],
    queryFn: () => attendanceService.getAttendance(tenantId, filters),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// ---------- QUERY: Get attendance by date ----------
export const useAttendanceByDate = (date, batch = null) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['attendance', tenantId, 'date', date, batch],
    queryFn: () => attendanceService.getAttendanceByDate(tenantId, date, batch),
    enabled: !!tenantId && !!date,
    staleTime: 5 * 60 * 1000,
  });
};

// ---------- QUERY: Get attendance grouped by batch ----------
export const useAttendanceByBatch = (startDate, endDate) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['attendance', tenantId, 'batch', startDate, endDate],
    queryFn: () => attendanceService.getAttendanceByBatch(tenantId, startDate, endDate),
    enabled: !!tenantId && !!startDate && !!endDate,
    staleTime: 5 * 60 * 1000,
  });
};

// ---------- QUERY: Daily summary for dashboard ----------
export const useDailyAttendanceSummary = (date) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['attendance', tenantId, 'daily-summary', date],
    queryFn: () => attendanceService.getDailySummary(tenantId, date),
    enabled: !!tenantId && !!date,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

// ---------- MUTATION: Create single attendance ----------
export const useCreateAttendance = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (data) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return attendanceService.createAttendance({ ...data, tenant_id: tenantId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
    },
  });
};

// ---------- MUTATION: Upsert batch attendance ----------
export const useUpsertAttendanceBatch = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (records) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return attendanceService.upsertAttendanceBatch(tenantId, records);
    },
    onSuccess: () => {
      // Invalidate all attendance queries
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
    },
  });
};

// ---------- MUTATION: Update attendance ----------
export const useUpdateAttendance = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: ({ id, updates }) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return attendanceService.updateAttendance(id, updates, tenantId);
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      queryClient.invalidateQueries({ queryKey: ['attendance', updated.id] });
    },
  });
};

// ---------- MUTATION: Delete attendance ----------
export const useDeleteAttendance = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (id) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return attendanceService.deleteAttendance(id, tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
    },
  });
};

// ---------- REPORT HOOKS ----------
export const useStudentReport = (studentId, startDate, endDate) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['attendance', tenantId, 'student-report', studentId, startDate, endDate],
    queryFn: () => attendanceService.getStudentReport(tenantId, studentId, startDate, endDate),
    enabled: !!tenantId && !!studentId && !!startDate && !!endDate,
    staleTime: 5 * 60 * 1000,
  });
};

export const useBatchReport = (batch, startDate, endDate) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['attendance', tenantId, 'batch-report', batch, startDate, endDate],
    queryFn: () => attendanceService.getBatchReport(tenantId, batch, startDate, endDate),
    enabled: !!tenantId && !!batch && !!startDate && !!endDate,
    staleTime: 5 * 60 * 1000,
  });
};

export const useDailyReport = (date, batch = null) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['attendance', tenantId, 'daily-report', date, batch],
    queryFn: () => attendanceService.getDailyReport(tenantId, date, batch),
    enabled: !!tenantId && !!date,
    staleTime: 2 * 60 * 1000,
  });
};

export const useMonthlyReport = (month, batch = null) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['attendance', tenantId, 'monthly-report', month, batch],
    queryFn: () => attendanceService.getMonthlyReport(tenantId, month, batch),
    enabled: !!tenantId && !!month,
    staleTime: 5 * 60 * 1000,
  });
};