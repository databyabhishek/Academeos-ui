import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { feeService } from '../services/feeService';
import { useAuthStore } from '../store/authStore';

// Helper to get tenant ID from auth store
const useTenantId = () => {
  const profile = useAuthStore((state) => state.profile);
  return profile?.tenant_id;
};

// ============================================================
// QUERIES: Fee Structures
// ============================================================

export const useFeeStructures = (filters = {}) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['feeStructures', tenantId, filters],
    queryFn: () => feeService.getFeeStructures(tenantId, filters),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useFeeStructure = (id) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['feeStructure', id, tenantId],
    queryFn: () => feeService.getFeeStructure(id, tenantId),
    enabled: !!id && !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

// ============================================================
// QUERIES: Student Fees
// ============================================================

export const useStudentFees = (filters = {}) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['studentFees', tenantId, filters],
    queryFn: () => feeService.getStudentFees(tenantId, filters),
    enabled: !!tenantId,
    staleTime: 3 * 60 * 1000,
  });
};

export const usePendingFees = (filters = {}) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['pendingFees', tenantId, filters],
    queryFn: () => feeService.getPendingFees(tenantId, filters),
    enabled: !!tenantId,
    staleTime: 3 * 60 * 1000,
  });
};

export const usePaidFees = (filters = {}) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['paidFees', tenantId, filters],
    queryFn: () => feeService.getPaidFees(tenantId, filters),
    enabled: !!tenantId,
    staleTime: 3 * 60 * 1000,
  });
};

// ============================================================
// QUERIES: Payments
// ============================================================

export const usePaymentHistory = (studentId, filters = {}) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['paymentHistory', tenantId, studentId, filters],
    queryFn: () => feeService.getPaymentHistory(tenantId, studentId, filters),
    enabled: !!tenantId && !!studentId,
    staleTime: 3 * 60 * 1000,
  });
};

export const useDailyCollection = (date) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['dailyCollection', tenantId, date],
    queryFn: () => feeService.getDailyCollection(tenantId, date),
    enabled: !!tenantId && !!date,
    staleTime: 2 * 60 * 1000,
  });
};

export const useMonthlyCollection = (month) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['monthlyCollection', tenantId, month],
    queryFn: () => feeService.getMonthlyCollection(tenantId, month),
    enabled: !!tenantId && !!month,
    staleTime: 5 * 60 * 1000,
  });
};

// ============================================================
// QUERIES: Dashboard Helpers
// ============================================================

export const useTotalCollection = (startDate, endDate) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['totalCollection', tenantId, startDate, endDate],
    queryFn: () => feeService.getTotalCollection(tenantId, startDate, endDate),
    enabled: !!tenantId && !!startDate && !!endDate,
    staleTime: 2 * 60 * 1000,
  });
};

export const useOutstandingBalance = () => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['outstandingBalance', tenantId],
    queryFn: () => feeService.getOutstandingBalance(tenantId),
    enabled: !!tenantId,
    staleTime: 3 * 60 * 1000,
  });
};

export const usePendingStudentCount = () => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['pendingStudentCount', tenantId],
    queryFn: () => feeService.getPendingStudentCount(tenantId),
    enabled: !!tenantId,
    staleTime: 3 * 60 * 1000,
  });
};

// ============================================================
// MUTATIONS: Fee Structures
// ============================================================

export const useCreateFeeStructure = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (data) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return feeService.createFeeStructure({ ...data, tenant_id: tenantId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feeStructures'] });
    },
  });
};

export const useUpdateFeeStructure = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: ({ id, updates }) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return feeService.updateFeeStructure(id, updates, tenantId);
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['feeStructures'] });
      queryClient.invalidateQueries({ queryKey: ['feeStructure', updated.id] });
    },
  });
};

export const useDeleteFeeStructure = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (id) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return feeService.deleteFeeStructure(id, tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feeStructures'] });
    },
  });
};

// ============================================================
// MUTATIONS: Assign Fees
// ============================================================

export const useAssignFeeToStudent = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (data) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return feeService.assignFeeToStudent({ ...data, tenant_id: tenantId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentFees'] });
      queryClient.invalidateQueries({ queryKey: ['pendingFees'] });
      queryClient.invalidateQueries({ queryKey: ['outstandingBalance'] });
      queryClient.invalidateQueries({ queryKey: ['pendingStudentCount'] });
    },
  });
};

export const useAssignFeeToBatch = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (data) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return feeService.assignFeeToBatch(tenantId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentFees'] });
      queryClient.invalidateQueries({ queryKey: ['pendingFees'] });
      queryClient.invalidateQueries({ queryKey: ['outstandingBalance'] });
      queryClient.invalidateQueries({ queryKey: ['pendingStudentCount'] });
    },
  });
};

// ============================================================
// MUTATIONS: Payments
// ============================================================

export const useRecordPayment = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (data) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return feeService.recordPayment({ ...data, tenant_id: tenantId });
    },
    onSuccess: (result) => {
      // Invalidate all related queries
      queryClient.invalidateQueries({ queryKey: ['studentFees'] });
      queryClient.invalidateQueries({ queryKey: ['pendingFees'] });
      queryClient.invalidateQueries({ queryKey: ['paidFees'] });
      queryClient.invalidateQueries({ queryKey: ['paymentHistory'] });
      queryClient.invalidateQueries({ queryKey: ['dailyCollection'] });
      queryClient.invalidateQueries({ queryKey: ['monthlyCollection'] });
      queryClient.invalidateQueries({ queryKey: ['totalCollection'] });
      queryClient.invalidateQueries({ queryKey: ['outstandingBalance'] });
      queryClient.invalidateQueries({ queryKey: ['pendingStudentCount'] });
      // Dashboard queries
      queryClient.invalidateQueries({ queryKey: ['feeDashboardMetrics'] });
      queryClient.invalidateQueries({ queryKey: ['collectionTrend'] });
      queryClient.invalidateQueries({ queryKey: ['monthlyCollectionTrend'] });
      queryClient.invalidateQueries({ queryKey: ['paymentMethodBreakdown'] });
      queryClient.invalidateQueries({ queryKey: ['recentPayments'] });
    },
  });
};

export const useUpdatePayment = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: ({ id, updates }) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return feeService.updatePayment(id, updates, tenantId);
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['paymentHistory'] });
      queryClient.invalidateQueries({ queryKey: ['dailyCollection'] });
      queryClient.invalidateQueries({ queryKey: ['monthlyCollection'] });
    },
  });
};

export const useDeletePayment = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (id) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return feeService.deletePayment(id, tenantId);
    },
    onSuccess: () => {
      // Invalidate all related queries
      queryClient.invalidateQueries({ queryKey: ['studentFees'] });
      queryClient.invalidateQueries({ queryKey: ['pendingFees'] });
      queryClient.invalidateQueries({ queryKey: ['paidFees'] });
      queryClient.invalidateQueries({ queryKey: ['paymentHistory'] });
      queryClient.invalidateQueries({ queryKey: ['dailyCollection'] });
      queryClient.invalidateQueries({ queryKey: ['monthlyCollection'] });
      queryClient.invalidateQueries({ queryKey: ['totalCollection'] });
      queryClient.invalidateQueries({ queryKey: ['outstandingBalance'] });
      queryClient.invalidateQueries({ queryKey: ['pendingStudentCount'] });
    },
  });
};

// ============================================================
// MUTATIONS: Update Student Fee
// ============================================================

export const useUpdateStudentFee = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: ({ id, updates }) => {
      if (!tenantId) throw new Error('No tenant ID found.');
      return feeService.updateStudentFee(id, updates, tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentFees'] });
      queryClient.invalidateQueries({ queryKey: ['pendingFees'] });
      queryClient.invalidateQueries({ queryKey: ['paidFees'] });
      queryClient.invalidateQueries({ queryKey: ['outstandingBalance'] });
      queryClient.invalidateQueries({ queryKey: ['pendingStudentCount'] });
    },
  });
};
// ============================================================
// REPORT HOOKS
// ============================================================

export const usePendingFeesReport = (filters = {}, pagination = {}) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['pendingFeesReport', tenantId, filters, pagination],
    queryFn: () => feeService.getPendingFeesReport(tenantId, filters, pagination),
    enabled: !!tenantId,
    staleTime: 3 * 60 * 1000,
  });
};

export const useFeeSummary = () => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['feeSummary', tenantId],
    queryFn: () => feeService.getFeeSummary(tenantId),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useStudentLedger = (studentId) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['studentLedger', tenantId, studentId],
    queryFn: () => feeService.getStudentLedger(tenantId, studentId),
    enabled: !!tenantId && !!studentId,
    staleTime: 3 * 60 * 1000,
  });
};

export const useDefaulters = (filters = {}) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['defaulters', tenantId, filters],
    queryFn: () => feeService.getDefaulters(tenantId, filters),
    enabled: !!tenantId,
    staleTime: 3 * 60 * 1000,
  });
};
// ============================================================
// DASHBOARD HOOKS
// ============================================================

export const useFeeDashboardMetrics = () => {
  const tenantId = useTenantId();
  const today = new Date().toISOString().split('T')[0];
  return useQuery({
    queryKey: ['feeDashboardMetrics', tenantId, today],
    queryFn: () => feeService.getFeeDashboardMetrics(tenantId, today),
    enabled: !!tenantId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchOnWindowFocus: true,
  });
};

export const useCollectionTrend = (days = 30) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['collectionTrend', tenantId, days],
    queryFn: () => feeService.getCollectionTrend(tenantId, days),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
  });
};

export const useMonthlyCollectionTrend = (months = 12) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['monthlyCollectionTrend', tenantId, months],
    queryFn: () => feeService.getMonthlyCollectionTrend(tenantId, months),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
  });
};

export const usePaymentMethodBreakdown = (startDate = null, endDate = null) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['paymentMethodBreakdown', tenantId, startDate, endDate],
    queryFn: () => feeService.getPaymentMethodBreakdown(tenantId, startDate, endDate),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useRecentPayments = (limit = 10) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['recentPayments', tenantId, limit],
    queryFn: () => feeService.getRecentPayments(tenantId, limit),
    enabled: !!tenantId,
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: true,
  });
};