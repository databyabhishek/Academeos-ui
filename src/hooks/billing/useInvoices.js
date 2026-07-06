import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { invoicesService } from '../../services/billing/invoicesService';
import { useAuthStore } from '../../store/authStore';

const useTenantId = () => {
  const profile = useAuthStore((state) => state.profile);
  return profile?.tenant_id;
};

const useIsSuperAdmin = () => {
  const profile = useAuthStore((state) => state.profile);
  return profile?.role === 'super_admin';
};

export const useInvoices = (filters = {}) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['invoices', tenantId, filters],
    queryFn: () => invoicesService.getInvoicesByTenant(tenantId, filters),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export const useInvoice = (id) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['invoice', id],
    queryFn: () => invoicesService.getInvoice(id, tenantId),
    enabled: !!id && !!tenantId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export const useGenerateInvoice = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();
  const isSuperAdmin = useIsSuperAdmin();
  return useMutation({
    mutationFn: (data) => {
      if (!isSuperAdmin) throw new Error('Unauthorized');
      return invoicesService.generateInvoice(tenantId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
  });
};

export const useUpdateInvoiceStatus = () => {
  const queryClient = useQueryClient();
  const tenantId = useTenantId();
  const isSuperAdmin = useIsSuperAdmin();
  return useMutation({
    mutationFn: ({ id, status }) => {
      if (!isSuperAdmin) throw new Error('Unauthorized');
      return invoicesService.updateInvoiceStatus(id, status, tenantId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['invoice'] });
    },
  });
};