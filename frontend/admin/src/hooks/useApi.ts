import { useQuery } from '@tanstack/react-query';
import { productsApi, categoriesApi, statsApi, ordersApi, usersApi } from '../lib/api';
import { useAdminAuthStore } from '../stores/authStore';

export function useProducts(params?: {
  page?: number;
  limit?: number;
  status?: string;
  featured?: boolean;
  search?: string;
}) {
  return useQuery({
    queryKey: ['admin-products', params],
    queryFn: () => productsApi.getAll(params),
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ['admin-product', slug],
    queryFn: () => productsApi.getBySlug(slug),
    enabled: !!slug,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => categoriesApi.getAll(),
  });
}

export function useDashboardStats() {
  const token = useAdminAuthStore((state) => state.token);
  return useQuery({
    queryKey: ['admin-dashboard-stats'],
    queryFn: () => statsApi.getDashboard(token || undefined),
    enabled: !!token,
  });
}

export function useOrders(params?: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
}) {
  const token = useAdminAuthStore((state) => state.token);
  return useQuery({
    queryKey: ['admin-orders', params],
    queryFn: () => ordersApi.getAll(params, token || undefined),
    enabled: !!token,
  });
}

export function useOrder(id: string) {
  const token = useAdminAuthStore((state) => state.token);
  return useQuery({
    queryKey: ['admin-order', id],
    queryFn: () => ordersApi.getById(id, token || undefined),
    enabled: !!id && !!token,
  });
}

export function useUsers(params?: {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  isActive?: string;
}) {
  const token = useAdminAuthStore((state) => state.token);
  return useQuery({
    queryKey: ['admin-users', params],
    queryFn: () => usersApi.getAll(params, token || undefined),
    enabled: !!token,
  });
}

export function useUser(id: string) {
  const token = useAdminAuthStore((state) => state.token);
  return useQuery({
    queryKey: ['admin-user', id],
    queryFn: () => usersApi.getById(id, token || undefined),
    enabled: !!id && !!token,
  });
}
