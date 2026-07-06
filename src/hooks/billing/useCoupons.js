import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { couponsService } from '../../services/billing/couponsService';
import { useAuthStore } from '../../store/authStore';

const useIsSuperAdmin = () => {
  const profile = useAuthStore((state) => state.profile);
  return profile?.role === 'super_admin';
};

export const useCoupons = (filters = {}) => {
  return useQuery({
    queryKey: ['coupons', filters],
    queryFn: () => couponsService.getCoupons(filters),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export const useCoupon = (id) => {
  return useQuery({
    queryKey: ['coupon', id],
    queryFn: () => couponsService.getCoupon(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export const useCreateCoupon = () => {
  const queryClient = useQueryClient();
  const isSuperAdmin = useIsSuperAdmin();
  return useMutation({
    mutationFn: (data) => {
      if (!isSuperAdmin) throw new Error('Unauthorized');
      return couponsService.createCoupon(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
    },
  });
};

export const useUpdateCoupon = () => {
  const queryClient = useQueryClient();
  const isSuperAdmin = useIsSuperAdmin();
  return useMutation({
    mutationFn: ({ id, updates }) => {
      if (!isSuperAdmin) throw new Error('Unauthorized');
      return couponsService.updateCoupon(id, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      queryClient.invalidateQueries({ queryKey: ['coupon'] });
    },
  });
};

export const useDeleteCoupon = () => {
  const queryClient = useQueryClient();
  const isSuperAdmin = useIsSuperAdmin();
  return useMutation({
    mutationFn: (id) => {
      if (!isSuperAdmin) throw new Error('Unauthorized');
      return couponsService.deleteCoupon(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
    },
  });
};

export const useValidateCoupon = (code) => {
  return useQuery({
    queryKey: ['couponValidation', code],
    queryFn: () => couponsService.validateCoupon(code),
    enabled: !!code,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
};