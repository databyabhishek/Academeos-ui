import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { parentService } from '../services/parentService';
import { useAuthStore } from '../store/authStore';

// Helper to get current user and tenant
const useAuth = () => {
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);
  const tenantId = profile?.tenant_id;
  const userId = user?.id;
  return { userId, tenantId };
};

// ---------- PARENT PROFILE ----------
export const useParentProfile = () => {
  const { userId, tenantId } = useAuth();
  return useQuery({
    queryKey: ['parentProfile', userId, tenantId],
    queryFn: () => parentService.getParentProfile(userId, tenantId),
    enabled: !!userId && !!tenantId,
    staleTime: 10 * 60 * 1000, // 10 minutes – rarely changes
    gcTime: 15 * 60 * 1000,
    retry: 2,
  });
};

export const useUpdateParentProfile = () => {
  const queryClient = useQueryClient();
  const { userId, tenantId } = useAuth();

  return useMutation({
    mutationFn: (updates) => {
      if (!userId || !tenantId) throw new Error('Not authenticated.');
      return parentService.updateParentProfile(userId, updates, tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parentProfile'] });
    },
  });
};

// ---------- CHILDREN ----------
export const useChildren = () => {
  const { userId, tenantId } = useAuth();
  return useQuery({
    queryKey: ['children', userId, tenantId],
    queryFn: () => parentService.getChildren(userId, tenantId),
    enabled: !!userId && !!tenantId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    placeholderData: (previousData) => previousData || [],
    retry: 2,
  });
};

export const useChild = (childId) => {
  const { userId, tenantId } = useAuth();
  return useQuery({
    queryKey: ['child', userId, childId, tenantId],
    queryFn: () => parentService.getChild(userId, childId, tenantId),
    enabled: !!userId && !!tenantId && !!childId,
    staleTime: 10 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    retry: 2,
  });
};

// ---------- ATTENDANCE ----------
export const useChildAttendance = (childId, filters = {}) => {
  const { userId, tenantId } = useAuth();
  const queryKey = ['childAttendance', userId, childId, tenantId, filters];

  return useQuery({
    queryKey,
    queryFn: () => parentService.getChildAttendance(userId, childId, tenantId, filters),
    enabled: !!userId && !!tenantId && !!childId,
    staleTime: 3 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    keepPreviousData: true,
    placeholderData: (previousData) => previousData || [],
    retry: 2,
    refetchOnWindowFocus: true, // attendance may update daily
  });
};

export const useAttendanceSummary = (childId, startDate, endDate) => {
  const { userId, tenantId } = useAuth();
  const queryKey = ['attendanceSummary', userId, childId, tenantId, startDate, endDate];

  return useQuery({
    queryKey,
    queryFn: () => parentService.getAttendanceSummary(userId, childId, tenantId, startDate, endDate),
    enabled: !!userId && !!tenantId && !!childId && !!startDate && !!endDate,
    staleTime: 3 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    keepPreviousData: true,
    placeholderData: (previousData) => previousData || { present: 0, absent: 0, leave: 0, late: 0, total: 0, percentage: 0 },
    retry: 2,
  });
};

// ---------- FEES ----------
export const useFeeStatus = (childId) => {
  const { userId, tenantId } = useAuth();
  const queryKey = ['feeStatus', userId, childId, tenantId];

  return useQuery({
    queryKey,
    queryFn: () => parentService.getFeeStatus(userId, childId, tenantId),
    enabled: !!userId && !!tenantId && !!childId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    keepPreviousData: true,
    placeholderData: (previousData) => previousData || [],
    retry: 2,
  });
};

export const usePendingFees = (childId) => {
  const { userId, tenantId } = useAuth();
  const queryKey = ['pendingFees', userId, childId, tenantId];

  return useQuery({
    queryKey,
    queryFn: () => parentService.getPendingFees(userId, childId, tenantId),
    enabled: !!userId && !!tenantId && !!childId,
    staleTime: 3 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    keepPreviousData: true,
    placeholderData: (previousData) => previousData || [],
    retry: 2,
  });
};

export const useFeeHistory = (childId) => {
  const { userId, tenantId } = useAuth();
  const queryKey = ['feeHistory', userId, childId, tenantId];

  return useQuery({
    queryKey,
    queryFn: () => parentService.getFeeHistory(userId, childId, tenantId),
    enabled: !!userId && !!tenantId && !!childId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    keepPreviousData: true,
    placeholderData: (previousData) => previousData || [],
    retry: 2,
  });
};

export const useDownloadReceipt = () => {
  const queryClient = useQueryClient();
  const { userId, tenantId } = useAuth();

  return useMutation({
    mutationFn: ({ childId, paymentId }) => {
      if (!userId || !tenantId) throw new Error('Not authenticated.');
      return parentService.downloadReceipt(userId, childId, tenantId, paymentId, userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feeHistory'] });
    },
  });
};

// ---------- EXAMINATION ----------
export const useExamResults = (childId, examId = null) => {
  const { userId, tenantId } = useAuth();
  const queryKey = ['examResults', userId, childId, tenantId, examId];

  return useQuery({
    queryKey,
    queryFn: () => parentService.getExamResults(userId, childId, tenantId, examId),
    enabled: !!userId && !!tenantId && !!childId,
    staleTime: 10 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    keepPreviousData: true,
    placeholderData: (previousData) => previousData || [],
    retry: 2,
  });
};

export const useReportCard = (childId, examId) => {
  const { userId, tenantId } = useAuth();
  const queryKey = ['reportCard', userId, childId, tenantId, examId];

  return useQuery({
    queryKey,
    queryFn: () => parentService.getReportCard(userId, childId, tenantId, examId, userId),
    enabled: !!userId && !!tenantId && !!childId && !!examId,
    staleTime: 15 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    keepPreviousData: true,
    retry: 2,
  });
};

export const useDownloadReportCard = () => {
  const queryClient = useQueryClient();
  const { userId, tenantId } = useAuth();

  return useMutation({
    mutationFn: ({ childId, examId }) => {
      if (!userId || !tenantId) throw new Error('Not authenticated.');
      return parentService.downloadReportCard(userId, childId, tenantId, examId, userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reportCard'] });
    },
  });
};

// ---------- HOMEWORK ----------
export const useHomework = (childId, filters = {}) => {
  const { userId, tenantId } = useAuth();
  const queryKey = ['parentHomework', userId, childId, tenantId, filters];

  return useQuery({
    queryKey,
    queryFn: () => parentService.getHomework(userId, childId, tenantId, filters),
    enabled: !!userId && !!tenantId && !!childId,
    staleTime: 3 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    keepPreviousData: true,
    placeholderData: (previousData) => previousData || [],
    retry: 2,
    refetchOnWindowFocus: true,
  });
};

export const useHomeworkDetails = (childId, homeworkId) => {
  const { userId, tenantId } = useAuth();
  const queryKey = ['parentHomeworkDetails', userId, childId, tenantId, homeworkId];

  return useQuery({
    queryKey,
    queryFn: () => parentService.getHomeworkDetails(userId, childId, tenantId, homeworkId),
    enabled: !!userId && !!tenantId && !!childId && !!homeworkId,
    staleTime: 3 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    keepPreviousData: true,
    retry: 2,
  });
};

// ---------- ANNOUNCEMENTS & NOTIFICATIONS ----------
export const useAnnouncements = (batch = null) => {
  const { tenantId } = useAuth();
  const queryKey = ['parentAnnouncements', tenantId, batch];

  return useQuery({
    queryKey,
    queryFn: () => parentService.getAnnouncements(tenantId, batch),
    enabled: !!tenantId,
    staleTime: 10 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    placeholderData: (previousData) => previousData || [],
    retry: 2,
    refetchOnWindowFocus: false,
  });
};

export const useNotifications = () => {
  const { userId, tenantId } = useAuth();
  const queryKey = ['notifications', userId, tenantId];

  return useQuery({
    queryKey,
    queryFn: () => parentService.getNotifications(tenantId, userId),
    enabled: !!userId && !!tenantId,
    staleTime: 1 * 60 * 1000,
    gcTime: 3 * 60 * 1000,
    placeholderData: (previousData) => previousData || [],
    retry: 2,
    refetchOnWindowFocus: true,
  });
};

// ---------- MUTATIONS ----------
export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();
  const { userId } = useAuth();

  return useMutation({
    mutationFn: (notificationId) => {
      if (!userId) throw new Error('Not authenticated.');
      return parentService.markNotificationRead(notificationId, userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();
  const { userId } = useAuth();

  return useMutation({
    mutationFn: () => {
      if (!userId) throw new Error('Not authenticated.');
      return parentService.markAllNotificationsRead(userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

export const useMarkAnnouncementRead = () => {
  const queryClient = useQueryClient();
  const { userId } = useAuth();

  return useMutation({
    mutationFn: (announcementId) => {
      if (!userId) throw new Error('Not authenticated.');
      return parentService.markAnnouncementRead(announcementId, userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parentAnnouncements'] });
    },
  });
};