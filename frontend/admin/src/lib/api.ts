// Admin API Configuration and Utilities
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  parentId: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  shortDescription: string | null;
  price: string;
  compareAtPrice: string | null;
  sku: string | null;
  stock: number;
  status: 'active' | 'draft' | 'out_of_stock';
  isFeatured: boolean;
  createdAt: string;
  updatedAt?: string;
  category: {
    id: string;
    name: string;
    slug: string;
  } | null;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  count?: number;
  pagination?: PaginationInfo;
  error?: { message: string };
}

/**
 * Input types for creating entities
 * These have required fields unlike Partial<Entity>
 */
export interface CreateProductInput {
  name: string;
  slug: string;
  price: number;
  stock: number;
  description?: string | null;
  shortDescription?: string | null;
  compareAtPrice?: number | null;
  sku?: string | null;
  categoryId?: string | null;
  status?: 'active' | 'draft' | 'out_of_stock';
  isFeatured?: boolean;
}

export interface UpdateProductInput {
  name?: string;
  slug?: string;
  price?: number;
  stock?: number;
  description?: string | null;
  shortDescription?: string | null;
  compareAtPrice?: number | null;
  sku?: string | null;
  categoryId?: string | null;
  status?: 'active' | 'draft' | 'out_of_stock';
  isFeatured?: boolean;
}

export interface CreateCategoryInput {
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  parentId?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export interface UpdateCategoryInput {
  name?: string;
  slug?: string;
  description?: string | null;
  image?: string | null;
  parentId?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

// Fetch wrapper with error handling
async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || 'Something went wrong');
  }
  
  return response.json();
}

// Categories API
export const categoriesApi = {
  getAll: () => fetchApi<ApiResponse<Category[]>>('/categories'),
  getBySlug: (slug: string) => fetchApi<ApiResponse<Category>>(`/categories/${slug}`),
};

// Products API
export const productsApi = {
  getAll: (params?: { 
    page?: number; 
    limit?: number; 
    status?: string;
    featured?: boolean;
    search?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    if (params?.status) searchParams.set('status', params.status);
    if (params?.featured) searchParams.set('featured', 'true');
    if (params?.search) searchParams.set('search', params.search);
    
    const query = searchParams.toString();
    return fetchApi<ApiResponse<Product[]>>(`/products${query ? `?${query}` : ''}`);
  },
  
  getBySlug: (slug: string) => fetchApi<ApiResponse<Product>>(`/products/${slug}`),
};

// Order Types
export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  productImage: string | null;
  price: string;
  quantity: number;
  subtotal: string;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  subtotal: string;
  shippingFee: string;
  discount: string;
  total: string;
  notes: string | null;
  paidAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
  };
  shippingAddress?: {
    id: string;
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2: string | null;
    city: string;
    state: string | null;
    postalCode: string | null;
    country: string;
  } | null;
  items?: OrderItem[];
}

// Orders API - requires authentication
export const ordersApi = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
    startDate?: string;
    endDate?: string;
  }, token?: string) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    if (params?.status) searchParams.set('status', params.status);
    if (params?.search) searchParams.set('search', params.search);
    if (params?.startDate) searchParams.set('startDate', params.startDate);
    if (params?.endDate) searchParams.set('endDate', params.endDate);
    
    const query = searchParams.toString();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(`${API_BASE_URL}/orders${query ? `?${query}` : ''}`, {
      headers,
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error?.message || 'Something went wrong');
    }
    
    return response.json();
  },
  
  getById: async (id: string, token?: string) => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
      headers,
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error?.message || 'Something went wrong');
    }
    
    return response.json();
  },
};

// Stats API
export const statsApi = {
  getDashboard: async (token?: string) => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(`${API_BASE_URL}/stats/dashboard`, {
      headers,
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error?.message || 'Failed to fetch dashboard stats');
    }
    
    return response.json();
  },
};

// Auth Types
export interface LoginInput {
  email: string;
  password: string;
}

export interface AdminUser {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  role: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: AdminUser;
    token: string;
  };
  error?: {
    code: string;
    message: string;
  };
}

// Settings Types
export interface StoreSettings {
  id: string;
  storeName: string;
  storeEmail: string;
  storePhone: string;
  storeAddress: string;
  storeDescription: string | null;
  storeLogo: string | null;
  storeFavicon: string | null;
  currency: string;
  currencySymbol: string;
  timezone: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentSettings {
  id: string;
  stripeEnabled: boolean;
  stripePublicKey: string;
  stripeSecretKey: string;
  codEnabled: boolean;
  bankTransferEnabled: boolean;
  bankAccountName: string;
  bankAccountNumber: string;
  bankName: string;
  bankSwiftCode: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ShippingSettings {
  id: string;
  shippingEnabled: boolean;
  freeShippingThreshold: number;
  shippingFee: number;
  internationalShippingEnabled: boolean;
  internationalShippingFee: number;
  estimatedDeliveryTime: string;
  createdAt: string;
  updatedAt: string;
}

// Auth API
async function postApi<T>(endpoint: string, data: unknown): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  
  const result = await response.json();
  
  if (!response.ok) {
    throw new Error(result.error?.message || 'Something went wrong');
  }
  
  return result;
}

export const authApi = {
  login: (data: LoginInput) => 
    postApi<AuthResponse>('/auth/login', data),
};

// User Types
export interface User {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  role: 'customer' | 'admin' | 'super_admin';
  avatar: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Users API - requires authentication
export const usersApi = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    isActive?: string;
  }, token?: string) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    if (params?.search) searchParams.set('search', params.search);
    if (params?.role) searchParams.set('role', params.role);
    if (params?.isActive) searchParams.set('isActive', params.isActive);
    
    const query = searchParams.toString();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(`${API_BASE_URL}/users${query ? `?${query}` : ''}`, {
      headers,
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error?.message || 'Something went wrong');
    }
    
    return response.json();
  },
  
  getById: async (id: string, token?: string) => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      headers,
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error?.message || 'Something went wrong');
    }
    
    return response.json();
  },
};

// Authenticated API helper
export function createAuthenticatedApi(token: string) {
  const authFetch = async <T>(endpoint: string, options?: RequestInit): Promise<T> => {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options?.headers,
      },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error?.message || 'Something went wrong');
    }
    
    return response.json();
  };

  return {
    // Products CRUD
    products: {
      create: (data: CreateProductInput) => 
        authFetch<ApiResponse<Product>>('/products', { 
          method: 'POST', 
          body: JSON.stringify(data) 
        }),
      update: (id: string, data: UpdateProductInput) => 
        authFetch<ApiResponse<Product>>(`/products/${id}`, { 
          method: 'PUT', 
          body: JSON.stringify(data) 
        }),
      delete: (id: string) => 
        authFetch<ApiResponse<null>>(`/products/${id}`, { 
          method: 'DELETE' 
        }),
    },
    // Categories CRUD
    categories: {
      create: (data: CreateCategoryInput) => 
        authFetch<ApiResponse<Category>>('/categories', { 
          method: 'POST', 
          body: JSON.stringify(data) 
        }),
      update: (id: string, data: UpdateCategoryInput) => 
        authFetch<ApiResponse<Category>>(`/categories/${id}`, { 
          method: 'PUT', 
          body: JSON.stringify(data) 
        }),
      delete: (id: string) => 
        authFetch<ApiResponse<null>>(`/categories/${id}`, { 
          method: 'DELETE' 
        }),
    },
    // Orders
    orders: {
      updateStatus: (id: string, status: string) =>
        authFetch<ApiResponse<Order>>(`/orders/${id}/status`, {
          method: 'PUT',
          body: JSON.stringify({ status }),
        }),
    },
    // Users CRUD
    users: {
      update: (id: string, data: Partial<{ firstName: string; lastName: string; phone: string; role: string }>) =>
        authFetch<ApiResponse<User>>(`/users/${id}`, {
          method: 'PUT',
          body: JSON.stringify(data),
        }),
      delete: (id: string) =>
        authFetch<ApiResponse<null>>(`/users/${id}`, {
          method: 'DELETE',
        }),
      toggleStatus: (id: string, isActive: boolean) =>
        authFetch<ApiResponse<User>>(`/users/${id}`, {
          method: 'PUT',
          body: JSON.stringify({ isActive }),
        }),
    },
    settings: {
      getStore: () => authFetch<ApiResponse<StoreSettings>>('/settings/store'),
      updateStore: (data: Partial<StoreSettings>) => authFetch<ApiResponse<StoreSettings>>('/settings/store', { method: 'PUT', body: JSON.stringify(data) }),
      getPayment: () => authFetch<ApiResponse<PaymentSettings>>('/settings/payment'),
      updatePayment: (data: Partial<PaymentSettings>) => authFetch<ApiResponse<PaymentSettings>>('/settings/payment', { method: 'PUT', body: JSON.stringify(data) }),
      getShipping: () => authFetch<ApiResponse<ShippingSettings>>('/settings/shipping'),
      updateShipping: (data: Partial<ShippingSettings>) => authFetch<ApiResponse<ShippingSettings>>('/settings/shipping', { method: 'PUT', body: JSON.stringify(data) }),
    },
  };
}


// Upload API
export const uploadApi = {
  uploadImage: async (file: File, token?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/upload/image`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error?.message || error.message || 'Failed to upload image');
    }

    return response.json();
  },
};

export { API_BASE_URL };


