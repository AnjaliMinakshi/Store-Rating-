export type UserRole = 'admin' | 'user' | 'owner';

export interface User {
  id: string;
  name: string;
  email: string;
  address: string;
  role: UserRole;
  createdAt: string;
  storeId?: string; // If they are a store owner, link to their store
}

export interface Store {
  id: string;
  name: string;
  email: string;
  address: string;
  createdAt: string;
}

export interface Rating {
  id: string;
  storeId: string;
  userId: string;
  userName: string; // denormalized for easy listing
  rating: number; // 1 to 5
  updatedAt: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
}
