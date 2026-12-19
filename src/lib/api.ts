import type {
  AdminOverview,
  AuthStatus,
  ContactMessage,
  FulfillmentType,
  GalleryItem,
  MediaItem,
  MenuItem,
  Order,
  OrderStatus,
  SiteContent,
} from '../types.ts';

let memoryToken = '';

export function setAdminToken(token: string) {
  memoryToken = token;
}

export function getAdminToken(): string {
  return memoryToken;
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  auth = false
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (auth && memoryToken) {
    headers.Authorization = `Bearer ${memoryToken}`;
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error((data as { error?: string }).error || `Request failed (${res.status})`);
    (err as Error & { status?: number }).status = res.status;
    throw err;
  }
  return data as T;
}

export const api = {
  // Public
  getSite: () => requestJson<SiteContent>('/api/site'),
  createOrder: (payload: {
    customerName: string;
    mobile: string;
    fulfillmentType: FulfillmentType;
    address: string;
    instructions: string;
    items: Array<{ productId: string; quantity: number }>;
  }) =>
    requestJson<{ order: Order }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  submitContact: (payload: {
    name: string;
    mobile: string;
    email: string;
    message: string;
  }) =>
    requestJson<{ success: boolean; id: string }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Auth
  getAuthStatus: () => requestJson<AuthStatus>('/api/auth/status'),
  setupAdmin: (email: string, password: string) =>
    requestJson<{ token: string; email: string; envManaged: boolean }>('/api/auth/setup', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  loginAdmin: (email: string, password: string) =>
    requestJson<{ token: string; email: string; envManaged: boolean }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  getAdminMe: () =>
    requestJson<{ email: string; role: string; envManaged: boolean }>('/api/auth/me', {}, true),
  logoutAdmin: () =>
    requestJson<{ success: boolean }>('/api/auth/logout', { method: 'POST' }, true),
  changePassword: (currentPassword: string, newPassword: string) =>
    requestJson<{ success: boolean }>(
      '/api/admin/change-password',
      { method: 'POST', body: JSON.stringify({ currentPassword, newPassword }) },
      true
    ),

  // Admin
  getOverview: () => requestJson<AdminOverview>('/api/admin/overview', {}, true),
  updateSiteSection: (section: string, payload: unknown) =>
    requestJson<{ site: SiteContent }>(
      `/api/admin/site/${section}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),

  createMenuItem: (payload: Partial<MenuItem>) =>
    requestJson<{ item: MenuItem; menuItems: MenuItem[]; categories: string[] }>(
      '/api/admin/menu',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  updateMenuItem: (id: string, payload: Partial<MenuItem>) =>
    requestJson<{ item: MenuItem; menuItems: MenuItem[]; categories: string[] }>(
      `/api/admin/menu/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),
  deleteMenuItem: (id: string) =>
    requestJson<{ menuItems: MenuItem[] }>(
      `/api/admin/menu/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    ),

  createGalleryItem: (payload: Partial<GalleryItem>) =>
    requestJson<{ item: GalleryItem; gallery: GalleryItem[] }>(
      '/api/admin/gallery',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),
  updateGalleryItem: (id: string, payload: Partial<GalleryItem>) =>
    requestJson<{ item: GalleryItem; gallery: GalleryItem[] }>(
      `/api/admin/gallery/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),
  deleteGalleryItem: (id: string) =>
    requestJson<{ gallery: GalleryItem[] }>(
      `/api/admin/gallery/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    ),

  getOrders: () => requestJson<{ orders: Order[] }>('/api/admin/orders', {}, true),
  updateOrderStatus: (id: string, status: OrderStatus) =>
    requestJson<{ order: Order }>(
      `/api/admin/orders/${encodeURIComponent(id)}/status`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      true
    ),
  deleteOrder: (id: string) =>
    requestJson<{ orders: Order[] }>(
      `/api/admin/orders/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    ),

  getMessages: () => requestJson<{ messages: ContactMessage[] }>('/api/admin/messages', {}, true),
  markMessageRead: (id: string, read: boolean) =>
    requestJson<{ message: ContactMessage }>(
      `/api/admin/messages/${encodeURIComponent(id)}/read`,
      { method: 'PATCH', body: JSON.stringify({ read }) },
      true
    ),
  deleteMessage: (id: string) =>
    requestJson<{ messages: ContactMessage[] }>(
      `/api/admin/messages/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    ),

  getMedia: () => requestJson<{ media: MediaItem[] }>('/api/admin/media', {}, true),
  uploadMedia: (name: string, dataUrl: string) =>
    requestJson<{ item: MediaItem; media: MediaItem[] }>(
      '/api/admin/media/upload',
      { method: 'POST', body: JSON.stringify({ name, dataUrl }) },
      true
    ),
  addMediaUrl: (name: string, url: string) =>
    requestJson<{ item: MediaItem; media: MediaItem[] }>(
      '/api/admin/media/url',
      { method: 'POST', body: JSON.stringify({ name, url }) },
      true
    ),
  deleteMedia: (id: string) =>
    requestJson<{ media: MediaItem[] }>(
      `/api/admin/media/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    ),
};
