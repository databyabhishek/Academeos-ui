import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { studentService } from '../services/studentService';
import { useAuthStore } from '../store/authStore';

// Helper to get tenant ID from auth store
const useTenantId = () => {
  const profile = useAuthStore((state) => state.profile);
  return profile?.tenant_id;
};

// ---------- QUERY: Get all students ----------
export const useStudents = (searchTerm = '') => {
  const tenantId = useTenantId();

  return useQuery({
    queryKey: ['students', tenantId, searchTerm],
    queryFn: () => studentService.getStudents(tenantId, searchTerm),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// ---------- QUERY: Get a single student ----------
export const useStudent = (id) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['student', id, tenantId],
    queryFn: () => studentService.getStudent(id, tenantId),
    enabled: !!id && !!tenantId,
  });
};

// ---------- MUTATION: Create student ----------
export const useCreateStudent = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (data) => {
      if (!tenantId) {
        throw new Error('No tenant ID found. Please ensure you are logged in.');
      }
      return studentService.createStudent({ ...data, tenant_id: tenantId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
};

// ---------- MUTATION: Update student ----------
export const useUpdateStudent = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: ({ id, data }) => studentService.updateStudent(id, data, tenantId),
    onSuccess: (updatedStudent) => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['student', updatedStudent.id] });
    },
  });
};

// ---------- MUTATION: Delete student ----------
export const useDeleteStudent = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();

  return useMutation({
    mutationFn: (id) => studentService.deleteStudent(id, tenantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
};