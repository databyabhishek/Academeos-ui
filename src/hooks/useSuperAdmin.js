import { useQuery } from '@tanstack/react-query';
import { superAdminService } from '../services/superAdminService';

export const useDashboardMetrics = () => {
  return useQuery({
    queryKey: ['superAdmin', 'dashboardMetrics'],
    queryFn: superAdminService.getDashboardMetrics,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
};

export const useRecentActivity = (limit = 10) => {
  return useQuery({
    queryKey: ['superAdmin', 'recentActivity', limit],
    queryFn: () => superAdminService.getRecentActivity(limit),
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};

export const useSubscriptionDistribution = () => {
  return useQuery({
    queryKey: ['superAdmin', 'subscriptionDistribution'],
    queryFn: superAdminService.getSubscriptionDistribution,
    staleTime: 10 * 60 * 1000,
    gcTime: 20 * 60 * 1000,
    retry: 2,
  });
};

export const useGrowthTrend = () => {
  return useQuery({
    queryKey: ['superAdmin', 'growthTrend'],
    queryFn: superAdminService.getGrowthTrend,
    staleTime: 10 * 60 * 1000,
    gcTime: 20 * 60 * 1000,
    retry: 2,
  });
};

export const useLatestSignups = (limit = 5) => {
  return useQuery({
    queryKey: ['superAdmin', 'latestSignups', limit],
    queryFn: () => superAdminService.getLatestSignups(limit),
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });
};
// ... existing exports, plus:

export const useActiveUsersTrend = () => {
  return useQuery({
    queryKey: ['superAdmin', 'activeUsersTrend'],
    queryFn: superAdminService.getActiveUsersTrend,
    staleTime: 10 * 60 * 1000,
    gcTime: 20 * 60 * 1000,
  });
};

export const useRevenueTrend = () => {
  return useQuery({
    queryKey: ['superAdmin', 'revenueTrend'],
    queryFn: superAdminService.getRevenueTrend,
    staleTime: 10 * 60 * 1000,
    gcTime: 20 * 60 * 1000,
  });
};