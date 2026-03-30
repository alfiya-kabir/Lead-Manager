export interface UserResponse {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  userType: string
  roleId: number | null
  tenantId?: number | null
  tenantKey?: string
  language: string
  timezone: string
  currency?: string
  createdAt: string
  updatedAt: string
}

export interface CreateUserPayload {
  username: string
  email: string
  password: string
  firstName: string
  lastName: string
  userType: string
  roleId: number | null
  tenantId?: number | null
  tenantKey?: string
  language: string
  timezone: string
  currency?: string
  cardData?: {
      totalUsers: number
      activeUsers: number
      admins: number
      newThisMonth: number
  }
}
export interface UserSearchParams {
  page?: number
  size?: number
  search?: string
  type?: string
  sortDir?: 'asc' | 'desc'
}

export interface UsersResponse {
  success: boolean
  message: string
  data: {
    content: any[]
    page: number
    size: number
    totalElements: number
    totalPages: number
    first: boolean
    last: boolean
    hasNext: boolean
    hasPrevious: boolean
    cardData?: {
      totalUsers: number
      activeUsers: number
      admins: number
      newThisMonth: number
    }
  }
  timestamp: string
}

export interface UserProfile {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  userType: string;
  roleNames: string;
  language: string;
  tenantKey: string;
  tenantId: number;
  status: string;
  timezone: string;
  currency: string;
  createdAt: string;
}
