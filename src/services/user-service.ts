/**
 * User Service
 * Handles user management and common dropdown data (user types, languages, currencies)
 */

import { apiClient } from '@/lib/api-client'
import { useAuthStore } from '@/store'
import type { User } from '@/types'
import type { EmailConfigPayload } from '@/types/email-config-types'
import type { CreateUserPayload, UsersResponse, UserSearchParams, UserProfile } from '@/types/user-types'

export default class UserService {
  private static readonly BASE_PATH = '/api/users'
  private static cache: Map<string, any> = new Map()

  /**
   * Save Email Configuration
   */
  static async saveEmailConfig(payload: EmailConfigPayload): Promise<any> {
    const res = await apiClient.post('/api/settings/email-config', payload);
    if (!res.success) {
      throw new Error(res.message || 'Failed to save email configuration');
    }
    return res.data;
  }

  /**
   * Get Email Configuration
   */
  static async getEmailConfig(userId: number): Promise<any> {
    const res = await apiClient.get(`/api/settings/email-config/${userId}`);
    if (!res.success) {
      throw new Error(res.message || 'Failed to fetch email configuration');
      return null;
    }
    return res.data;
  }

  private static getFromCache<T>(key: string): T | null {
    const entry = this.cache.get(key)
    if (!entry) return null
    const { value, expiry } = entry
    if (Date.now() > expiry) {
      this.cache.delete(key)
      return null
    }
    return value as T
  }

  private static setCache<T>(key: string, value: T, ttlMs = 5 * 60 * 1000) {
    this.cache.set(key, { value, expiry: Date.now() + ttlMs })
  }

  /**
   * Clear all cached data
   */
  static clearCache() {
    this.cache.clear()
  }

  /**
   * Get User Profile
   */
  static async getUserProfile(): Promise<UserProfile> {
    const res = await apiClient.get<UserProfile>('/api/settings/user/profile');
    if (!res.success) {
      throw new Error(res.message || 'Failed to fetch user profile');
    }
    return res.data;
  }

  /**
   * Get User Types
   */


  // Register (create) a new user
  static async registerUser(payload: CreateUserPayload) {
    const res = await apiClient.post(`/api/auth/register`, payload)
    return res.data
  }

  static async getUsers(params: UserSearchParams = {}): Promise<UsersResponse> {
    const user = useAuthStore.getState().user

    const {
      page = 0,
      size = 20,
      search,
      type,
      sortDir = 'asc'
    } = params

    const searchParams = new URLSearchParams()
    searchParams.append('page', page.toString())
    searchParams.append('size', size.toString())

    if (search) searchParams.append('search', search)
    if (type) searchParams.append('type', type)
    if (sortDir) searchParams.append('sortDir', sortDir)

    const queryString = searchParams.toString()
    const url = `/api/users/get${queryString ? `?${queryString}` : ''}`

    const headers: Record<string, string> = {}

    const response = await apiClient.get<UsersResponse>(url, { headers })
    return response.data
  }



  /**
   * Update user
   */
  static async editUser(payload: any): Promise<User> {
    const res = await apiClient.put<User>(`${this.BASE_PATH}/update`, payload)
    return res.data
  }

  /**
   * Delete user
   */
  static async deleteUser(userId: number): Promise<void> {
    const query = new URLSearchParams({ userId: userId.toString() }).toString();
    const res = await apiClient.delete(`${this.BASE_PATH}/delete?${query}`);

    if (!res.success) {
      throw new Error('Failed to delete user');
    }
  }

  /**
   * Get user by ID
   */
  static async getUserById(userId: number): Promise<User> {
    const query = new URLSearchParams({ userId: userId.toString() }).toString();
    const res = await apiClient.get<User>(`${this.BASE_PATH}/get-by-id?${query}`);

    if (!res.success) {
      throw new Error('Failed to fetch user');
    }

    return res.data;
  }
  static async getUserTypes(): Promise<{ code: string; label: string }[]> {
    const cacheKey = 'userTypes'
    const cached = this.getFromCache<{ code: string; label: string }[]>(cacheKey)
    if (cached) return cached

    // The API returns the array directly, not wrapped in an object
    const response = await apiClient.get<string[]>('/api/common/user-types')

    // response.data IS the array itself
    const userTypesArray = response.data

    const mapped = (userTypesArray ?? []).map((ut: string) => ({
      code: ut,
      label: ut.replaceAll('_', ' '),
    }))
    this.setCache(cacheKey, mapped)
    return mapped
  }

  static async searchLanguages(query: string): Promise<{ code: string; label: string }[]> {
    const cacheKey = `languages-search-${query}`
    const cached = this.getFromCache<{ code: string; label: string }[]>(cacheKey)
    if (cached) return cached

    const url = `/api/common/languages?search=${encodeURIComponent(query)}`

    const res = await apiClient.get<{
      total: number
      size: number
      page: number
      items: { code: string; displayName: string }[]
    }>(url)

    if (!res.success) return []

    const mapped = res.data.items.map(lang => ({
      code: lang.code,
      label: lang.displayName,
    }))

    this.setCache(cacheKey, mapped)
    return mapped
  }

  static async searchCurrencies(query: string): Promise<{ code: string; label: string; symbol: string }[]> {
    const cacheKey = `currencies-search-${query}`
    const cached = this.getFromCache<{ code: string; label: string; symbol: string }[]>(cacheKey)
    if (cached) return cached

    const url = `/api/common/currencies?search=${encodeURIComponent(query)}`

    const res = await apiClient.get<{
      total: number;
      size: number;
      page: number;
      items: { symbol: string; code: string; displayName: string }[]
    }>(url)

    if (!res.success) return []

    // Access the items array from the response data
    const mapped = res.data.items.map(curr => ({
      code: curr.code,
      label: curr.displayName,
      symbol: curr.symbol,
    }))

    this.setCache(cacheKey, mapped)
    return mapped
  }

  /**
 * Get Roles
 */
  static async getRoles(userType?: string): Promise<{ code: string; label: string }[]> {
    const cacheKey = `roles-${userType || 'all'}`
    const cached = this.getFromCache<{ code: string; label: string }[]>(cacheKey)
    if (cached) return cached

    const params = new URLSearchParams()
    if (userType) {
      params.append('userType', userType)
    }

    const queryString = params.toString()
    const url = `/api/roles/platform${queryString ? `?${queryString}` : ''}`

    const res = await apiClient.get<{ id: number; name: string; code: string }[]>(url)

    const mapped = res.data.map((role) => ({
      code: role.id.toString(),
      label: role.name,
    }))

    this.setCache(cacheKey, mapped)
    return mapped
  }

  static async getTenantsDropdown(): Promise<{ id: number; name: string }[]> {
    const cacheKey = 'tenantsDropdown';
    const cached = this.getFromCache<{ id: number; name: string }[]>(cacheKey);
    if (cached) return cached;

    const res = await apiClient.get<{ id: number; name: string }[]>('/api/platform-admin/tenants/dropdown');

    this.setCache(cacheKey, res.data);
    return res.data;
  }

  static async searchTimezones(query: string): Promise<{ code: string; label: string }[]> {
    const cacheKey = `timezones-search-${query}`
    const cached = this.getFromCache<{ code: string; label: string }[]>(cacheKey)
    if (cached) return cached

    const url = `/api/common/timezone?search=${encodeURIComponent(query)}`

    const res = await apiClient.get<{
      items: { symbol: string; code: string; displayName: string }[]
    }>(url)

    if (!res.success) return []

    const mapped = res.data.items.map(tz => ({
      code: tz.code,
      label: `${tz.displayName} (${tz.code})`, // clearer in dropdown
    }))
    this.setCache(cacheKey, mapped)
    return mapped
  }





}
