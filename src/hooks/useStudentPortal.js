import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { studentPortalService } from '../services/studentPortalService';
import { useAuthStore } from '../store/authStore';

// Helper to get current user and tenant
const useAuth = () => {
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);
  const tenantId = profile?.tenant_id;
  const userId = user?.id;
  return { userId, tenantId };
};

// ---------- STUDENT PROFILE ----------
export const useStudentProfile = () => {
  const { userId, tenantId } = useAuth();
  return useQuery({
    queryKey: ['studentProfile', userId, tenantId],
    queryFn: () => studentPortalService.getStudentProfile(userId, tenantId),
    enabled: !!userId && !!tenantId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};

export const useUpdateStudentProfile = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useAuth();

  return useMutation({
    mutationFn: ({ studentId, updates }) => {
      if (!tenantId) throw new Error('Not authenticated.');
      return studentPortalService.updateStudentProfile(studentId, updates, tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentProfile'] });
    },
  });
};

// ---------- ATTENDANCE ----------
export const useAttendanceHistory = (studentId, filters = {}) => {
  const { tenantId } = useAuth();
  const queryKey = ['attendanceHistory', studentId, tenantId, filters];

  return useQuery({
    queryKey,
    queryFn: () => studentPortalService.getAttendanceHistory(studentId, tenantId, filters),
    enabled: !!tenantId && !!studentId,
    staleTime: 3 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    keepPreviousData: true,
    placeholderData: (previousData) => previousData || [],
    retry: 2,
    refetchOnWindowFocus: true,
  });
};

export const useAttendancePercentage = (studentId, startDate, endDate) => {
  const { tenantId } = useAuth();
  const queryKey = ['attendancePercentage', studentId, tenantId, startDate, endDate];

  return useQuery({
    queryKey,
    queryFn: () => studentPortalService.getAttendancePercentage(studentId, tenantId, startDate, endDate),
    enabled: !!tenantId && !!studentId && !!startDate && !!endDate,
    staleTime: 3 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    keepPreviousData: true,
    placeholderData: (previousData) => previousData || 0,
    retry: 2,
  });
};

// ---------- TIMETABLE ----------
export const useTimetable = (studentId) => {
  const { tenantId } = useAuth();
  const queryKey = ['timetable', studentId, tenantId];

  return useQuery({
    queryKey,
    queryFn: () => studentPortalService.getTimetable(studentId, tenantId),
    enabled: !!tenantId && !!studentId,
    staleTime: 15 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    placeholderData: (previousData) => previousData || [],
    retry: 2,
    refetchOnWindowFocus: false,
  });
};

// ---------- SUBJECTS ----------
export const useStudentSubjects = (studentId) => {
  const { tenantId } = useAuth();
  const queryKey = ['studentSubjects', studentId, tenantId];

  return useQuery({
    queryKey,
    queryFn: () => studentPortalService.getSubjects(studentId, tenantId),
    enabled: !!tenantId && !!studentId,
    staleTime: 10 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    placeholderData: (previousData) => previousData || [],
    retry: 2,
  });
};

// ---------- HOMEWORK ----------
export const useStudentHomework = (studentId, filters = {}) => {
  const { tenantId } = useAuth();
  const queryKey = ['studentHomework', studentId, tenantId, filters];

  return useQuery({
    queryKey,
    queryFn: () => studentPortalService.getHomework(studentId, tenantId, filters),
    enabled: !!tenantId && !!studentId,
    staleTime: 3 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    keepPreviousData: true,
    placeholderData: (previousData) => previousData || [],
    retry: 2,
    refetchOnWindowFocus: true,
  });
};

export const useSubmitHomework = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useAuth();

  return useMutation({
    mutationFn: ({ studentId, homeworkId, submissionData }) => {
      if (!tenantId) throw new Error('Not authenticated.');
      return studentPortalService.submitHomework(studentId, tenantId, homeworkId, submissionData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentHomework'] });
    },
  });
};

// ---------- EXAMS ----------
export const useStudentUpcomingExams = (studentId, limit = 5) => {
  const { tenantId } = useAuth();
  const queryKey = ['studentUpcomingExams', studentId, tenantId, limit];

  return useQuery({
    queryKey,
    queryFn: () => studentPortalService.getUpcomingExams(studentId, tenantId, limit),
    enabled: !!tenantId && !!studentId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    keepPreviousData: true,
    placeholderData: (previousData) => previousData || [],
    retry: 2,
    refetchOnWindowFocus: true,
  });
};

export const useStudentExamResults = (studentId, examId = null) => {
  const { tenantId } = useAuth();
  const queryKey = ['studentExamResults', studentId, tenantId, examId];

  return useQuery({
    queryKey,
    queryFn: () => studentPortalService.getExamResults(studentId, tenantId, examId),
    enabled: !!tenantId && !!studentId,
    staleTime: 10 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    keepPreviousData: true,
    placeholderData: (previousData) => previousData || [],
    retry: 2,
  });
};

// ---------- DOWNLOADS ----------
export const useReportCards = (studentId) => {
  const { tenantId } = useAuth();
  const queryKey = ['reportCards', studentId, tenantId];

  return useQuery({
    queryKey,
    queryFn: () => studentPortalService.getReportCards(studentId, tenantId),
    enabled: !!tenantId && !!studentId,
    staleTime: 15 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    placeholderData: (previousData) => previousData || [],
    retry: 2,
  });
};

export const useFeeReceipts = (studentId) => {
  const { tenantId } = useAuth();
  const queryKey = ['feeReceipts', studentId, tenantId];

  return useQuery({
    queryKey,
    queryFn: () => studentPortalService.getFeeReceipts(studentId, tenantId),
    enabled: !!tenantId && !!studentId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    placeholderData: (previousData) => previousData || [],
    retry: 2,
  });
};

// ---------- ANNOUNCEMENTS ----------
export const useStudentAnnouncements = (studentId) => {
  const { tenantId } = useAuth();
  const queryKey = ['studentAnnouncements', studentId, tenantId];

  return useQuery({
    queryKey,
    queryFn: () => studentPortalService.getAnnouncements(studentId, tenantId),
    enabled: !!tenantId && !!studentId,
    staleTime: 10 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    placeholderData: (previousData) => previousData || [],
    retry: 2,
    refetchOnWindowFocus: false,
  });
};