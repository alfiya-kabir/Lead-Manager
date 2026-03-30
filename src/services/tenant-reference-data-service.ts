/**
 * Tenant Reference Data Service
 * Comprehensive API integration for tenant-specific reference data with hierarchical support
 */

import { apiClient } from '@/lib/api-client'
import type {
  TenantReferenceCategory,
  TenantReferenceData,
  CreateCategoryRequest,
  UpdateCategoryRequest,
  CreateReferenceDataRequest,
  UpdateReferenceDataRequest,
  BulkReferenceDataRequest,
  BulkOperationResponse,
  HierarchyValidationResult,
  CacheStats,
  GetCategoriesOptions,
  GetReferenceDataOptions
} from '@/types/reference-data'

// ========================================
// CACHE CONFIGURATION
// ========================================

interface CacheEntry<T> {
  data: T
  timestamp: number
  expiresAt: number
}

class ReferenceDataCache {
  private cache = new Map<string, CacheEntry<any>>()
  private readonly DEFAULT_TTL = 5 * 60 * 1000 // 5 minutes
  private readonly HIERARCHY_TTL = 10 * 60 * 1000 // 10 minutes for hierarchical data

  set<T>(key: string, data: T, ttl?: number): void {
    const now = Date.now()
    const expiry = now + (ttl || this.DEFAULT_TTL)

    this.cache.set(key, {
      data,
      timestamp: now,
      expiresAt: expiry
    })
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key)

    if (!entry) return null

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key)
      return null
    }

    return entry.data as T
  }

  invalidate(pattern: string): void {
    const keys = Array.from(this.cache.keys())
    keys.forEach(key => {
      if (key.includes(pattern)) {
        this.cache.delete(key)
      }
    })
  }

  clear(): void {
    this.cache.clear()
  }

  size(): number {
    return this.cache.size
  }

  getStats(): CacheStats {
    const now = Date.now()
    const entries = Array.from(this.cache.entries()).map(([key, entry]) => ({
      key,
      age: now - entry.timestamp,
      ttl: entry.expiresAt - now
    }))

    return { size: this.cache.size, entries }
  }
}

// ========================================
// SERVICE IMPLEMENTATION
// ========================================

export class TenantReferenceDataService {
  private static cache = new ReferenceDataCache()
  private static currentTenantId: number | null = null

  /**
   * Set the current tenant ID for API calls
   */
  static setTenantId(tenantId: number): void {
    if (this.currentTenantId !== tenantId) {
      this.currentTenantId = tenantId
      // Clear cache when tenant changes
      this.cache.clear()
    }
  }

  private static getTenantId(): number {
    if (this.currentTenantId === null || this.currentTenantId === undefined) {
      throw new Error('Tenant ID not set. Call setTenantId() first.')
    }
    return this.currentTenantId
  }

  private static getBasePath(): string {
    return `/api/v1/tenants/${this.getTenantId()}`
  }

  // ========================================
  // CATEGORY MANAGEMENT
  // ========================================

  /**
   * Get all reference categories with optional filtering and pagination
   */
  static async getCategories(options: GetCategoriesOptions & {
    search?: string;
    status?: string;
    page?: number;
    size?: number;
    sortDir?: string;
    archived?: boolean;
  } = {}): Promise<any> {
    const { active, hierarchical, inUse, useCache = true, search, status, page, size, sortDir, archived } = options

    // For paginated requests, don't use cache
    const shouldUseCache = useCache && page === undefined && size === undefined
    const cacheKey = `categories_${this.getTenantId()}_${JSON.stringify({ active, hierarchical, inUse, search, status, sortDir, archived })}`

    if (shouldUseCache) {
      const cached = this.cache.get<TenantReferenceCategory[]>(cacheKey)
      if (cached) return cached
    }

    const params = new URLSearchParams()
    if (active !== undefined) params.append('active', active.toString())
    if (hierarchical !== undefined) params.append('hierarchical', hierarchical.toString())
    if (inUse !== undefined) params.append('inUse', inUse.toString())
    if (archived !== undefined) params.append('archived', archived.toString())
    if (search) params.append('search', search)
    if (status) params.append('status', status)
    if (page !== undefined) params.append('page', page.toString())
    if (size !== undefined) params.append('size', size.toString())
    if (sortDir) params.append('sortDir', sortDir)

    const queryString = params.toString()
    const url = `${this.getBasePath()}/reference-categories${queryString ? `?${queryString}` : ''}`

    const response = await apiClient.get<any>(url)

    // Handle both paginated and non-paginated responses
    if (page !== undefined || size !== undefined) {
      // Return paginated response structure
      return response.data || response
    } else {
      // Return simple array for non-paginated requests
      const categories = response.data?.data || []

      if (shouldUseCache) {
        this.cache.set(cacheKey, categories)
      }

      return categories
    }
  }

  /**
   * Get category by ID
   */
  static async getCategoryById(categoryId: number, useCache = true): Promise<TenantReferenceCategory | null> {
    const cacheKey = `category_${this.getTenantId()}_${categoryId}`

    if (useCache) {
      const cached = this.cache.get<TenantReferenceCategory>(cacheKey)
      if (cached) return cached
    }

    const response = await apiClient.get<{ data: TenantReferenceCategory }>(
      `${this.getBasePath()}/reference-categories/${categoryId}`
    )

    const category = response.data.data || null
    if (useCache) {
      this.cache.set(cacheKey, category)
    }

    return category
  }


  /**
   * Get detailed category information by ID (the view endpoint that includes reference data)
   */
  static async getCategoryViewById(categoryId: number): Promise<any> {

    const response = await apiClient.get<any>(
      `${this.getBasePath()}/reference-categories/view/${categoryId}`
    )

    return response.data || null
  }

  /**
   * Create new reference category
   */
  static async createCategory(request: CreateCategoryRequest): Promise<TenantReferenceCategory> {
    const response = await apiClient.post<{ data: TenantReferenceCategory }>(
      `${this.getBasePath()}/reference-categories`,
      request
    )

    // Invalidate categories cache
    this.cache.invalidate(`categories_${this.getTenantId()}`)

    return response.data.data || null
  }

  /**
   * Update reference category
   */
  static async updateCategory(categoryId: number, request: UpdateCategoryRequest): Promise<TenantReferenceCategory> {
    const response = await apiClient.put<{ data: TenantReferenceCategory }>(
      `${this.getBasePath()}/reference-categories/${categoryId}`,
      request
    )

    // Invalidate cache
    this.cache.invalidate(`categories_${this.getTenantId()}`)
    this.cache.invalidate(`category_${this.getTenantId()}_${categoryId}`)

    return response.data.data || null
  }

  /**
   * Delete reference category
   */
  static async deleteCategory(categoryId: number): Promise<void> {
    await apiClient.delete(`${this.getBasePath()}/reference-categories/${categoryId}`)

    // Invalidate cache
    this.cache.invalidate(`categories_${this.getTenantId()}`)
    this.cache.invalidate(`category_${this.getTenantId()}_${categoryId}`)
  }

  /**
   * Get all available field types for reference data
   */
  static async getFieldTypes(): Promise<any[]> {
    const url = `${this.getBasePath()}/reference-data/field-types`;
    const response = await apiClient.get<any>(url);
    // Handle direct array, data wrapper, or data.data wrapper
    if (Array.isArray(response)) return response;
    return response.data?.data || response.data || [];
  }
  static async getTemplateCategoryKeys(): Promise<any[]> {
    const url = `${this.getBasePath()}/reference-data/template/category-keys`;
    const response = await apiClient.get<any>(url);
    /**
     * Data Unpacking:
     * Handles direct array, standard API wrapper, or nested domain data.
     * Specifically checks for 'categoryKeys' if response.data is an object.
     */
    const unwrapped = response.data?.data || response.data || response || [];
    if (Array.isArray(unwrapped)) return unwrapped;
    return unwrapped.categoryKeys || unwrapped.data || [];
  }

  // ========================================
  // REFERENCE DATA MANAGEMENT
  // ========================================

  /**
   * Get reference data by category with optional search
   */
  static async getReferenceDataByCategory(
    categoryKey: string,
    options: GetReferenceDataOptions = {}
  ): Promise<TenantReferenceData[]> {
    const { active = true, search, useCache = true } = options
    const cacheKey = `ref_data_${this.getTenantId()}_${categoryKey}_${JSON.stringify({ active, search })}`

    if (useCache && !search) {
      const cached = this.cache.get<TenantReferenceData[]>(cacheKey)
      if (cached) return cached
    }

    const params = new URLSearchParams()
    params.append('active', active.toString())
    if (search) params.append('search', search)

    const url = `${this.getBasePath()}/reference-data/${categoryKey}?${params.toString()}`
    const response = await apiClient.get<{ data: TenantReferenceData[] }>(url)
    const data = response.data || []

    if (useCache && !search) {
      this.cache.set(cacheKey, data)
    }

    return data.data || []
  }

  /**
   * Get root items for hierarchical categories
   */
  static async getRootItems(categoryKey: string, useCache = true): Promise<TenantReferenceData[]> {
    const cacheKey = `roots_${this.getTenantId()}_${categoryKey}`

    if (useCache) {
      const cached = this.cache.get<TenantReferenceData[]>(cacheKey)
      if (cached) return cached
    }

    const response = await apiClient.get<{ data: TenantReferenceData[] }>(
      `${this.getBasePath()}/reference-data/${categoryKey}/roots`
    )

    const data = response.data || []
    if (useCache) {
      this.cache.set(cacheKey, data, this.cache['HIERARCHY_TTL'])
    }

    return data.data || []
  }

  /**
   * Get children for a parent item
   */
  static async getChildrenByParentId(
    categoryKey: string,
    parentId: number,
    useCache = true
  ): Promise<TenantReferenceData[]> {
    const cacheKey = `children_${this.getTenantId()}_${categoryKey}_${parentId}`

    if (useCache) {
      const cached = this.cache.get<TenantReferenceData[]>(cacheKey)
      if (cached) return cached
    }

    const response = await apiClient.get<{ data: TenantReferenceData[] }>(
      `${this.getBasePath()}/reference-data/${categoryKey}/${parentId}/children`
    )

    const data = response.data || []
    if (useCache) {
      this.cache.set(cacheKey, data, this.cache['HIERARCHY_TTL'])
    }

    return data.data || []
  }

  /**
   * Get reference data item by ID
   */
  static async getReferenceDataById(dataId: number, useCache = true): Promise<TenantReferenceData> {
    const cacheKey = `ref_item_${this.getTenantId()}_${dataId}`

    if (useCache) {
      const cached = this.cache.get<TenantReferenceData>(cacheKey)
      if (cached) return cached
    }

    const response = await apiClient.get<{ data: TenantReferenceData }>(
      `${this.getBasePath()}/reference-data/${dataId}`
    )

    const data = response.data
    if (useCache) {
      this.cache.set(cacheKey, data)
    }

    return data.data || null
  }

  /**
   * Create reference data item
   */
  static async createReferenceData(
    categoryKey: string,
    request: CreateReferenceDataRequest
  ): Promise<TenantReferenceData> {
    const response = await apiClient.post<{ data: TenantReferenceData }>(
      `${this.getBasePath()}/reference-data/${categoryKey}`,
      request
    )

    // Invalidate related cache entries
    this.cache.invalidate(`ref_data_${this.getTenantId()}_${categoryKey}`)
    if (request.parentId) {
      this.cache.invalidate(`children_${this.getTenantId()}_${categoryKey}_${request.parentId}`)
    } else {
      this.cache.invalidate(`roots_${this.getTenantId()}_${categoryKey}`)
    }

    return response.data.data || null
  }

  /**
   * Update reference data item
   */
  static async updateReferenceData(
    dataId: number,
    request: UpdateReferenceDataRequest
  ): Promise<TenantReferenceData> {
    const response = await apiClient.put<{ data: TenantReferenceData }>(
      `${this.getBasePath()}/reference-data/${dataId}`,
      request
    )

    // Invalidate cache
    this.cache.invalidate(`ref_item_${this.getTenantId()}_${dataId}`)
    // Invalidate category cache (we don't know which category this belongs to)
    this.cache.invalidate(`ref_data_${this.getTenantId()}`)
    this.cache.invalidate(`children_${this.getTenantId()}`)
    this.cache.invalidate(`roots_${this.getTenantId()}`)

    return response.data.data || null
  }

  /**
   * Delete reference data item
   */
  static async deleteReferenceData(dataId: number): Promise<void> {
    await apiClient.delete(`${this.getBasePath()}/reference-data/${dataId}`)

    // Invalidate cache
    this.cache.invalidate(`ref_item_${this.getTenantId()}_${dataId}`)
    this.cache.invalidate(`ref_data_${this.getTenantId()}`)
    this.cache.invalidate(`children_${this.getTenantId()}`)
    this.cache.invalidate(`roots_${this.getTenantId()}`)
  }

  /**
   * Bulk create reference data items
   */
  static async bulkCreateReferenceData(
    categoryKey: string,
    request: BulkReferenceDataRequest
  ): Promise<BulkOperationResponse> {
    const response = await apiClient.post<{ data: BulkOperationResponse }>(
      `${this.getBasePath()}/reference-data/${categoryKey}/bulk`,
      request
    )

    // Invalidate related cache
    this.cache.invalidate(`ref_data_${this.getTenantId()}_${categoryKey}`)
    this.cache.invalidate(`children_${this.getTenantId()}_${categoryKey}`)
    this.cache.invalidate(`roots_${this.getTenantId()}_${categoryKey}`)

    return response.data.data || { success: [], errors: [] }
  }

  // ========================================
  // UTILITY METHODS
  // ========================================

  /**
   * Search reference data across categories
   */
  static async searchReferenceData(
    categoryKey: string,
    searchTerm: string
  ): Promise<TenantReferenceData[]> {
    return this.getReferenceDataByCategory(categoryKey, {
      search: searchTerm,
      useCache: false // Don't cache search results
    })
  }

  /**
   * Build hierarchical tree structure from flat reference data
   */
  static buildHierarchicalTree(flatData: TenantReferenceData[]): TenantReferenceData[] {
    const itemMap = new Map<number, TenantReferenceData & { children?: TenantReferenceData[] }>()
    const rootItems: TenantReferenceData[] = []

    // First pass: Create map of all items
    flatData.forEach(item => {
      itemMap.set(item.id, { ...item, children: [] })
    })

    // Second pass: Build tree structure
    flatData.forEach(item => {
      const itemWithChildren = itemMap.get(item.id)!

      if (item.parentId) {
        const parent = itemMap.get(item.parentId)
        if (parent) {
          parent.children = parent.children || []
          parent.children.push(itemWithChildren)
        }
      } else {
        rootItems.push(itemWithChildren)
      }
    })

    return rootItems
  }

  /**
   * Get full path for a hierarchical item (e.g., "USA > California > San Francisco")
   */
  static async getItemPath(
    dataId: number,
    separator: string = ' > '
  ): Promise<string> {
    const item = await this.getReferenceDataById(dataId)
    const path: string[] = [item.name]

    let currentItem = item
    while (currentItem.parentId) {
      const parent = await this.getReferenceDataById(currentItem.parentId)
      path.unshift(parent.name)
      currentItem = parent
    }

    return path.join(separator)
  }

  /**
   * Validate hierarchical data integrity
   */
  static async validateHierarchy(categoryKey: string): Promise<HierarchyValidationResult> {
    const allData = await this.getReferenceDataByCategory(categoryKey, { useCache: false })
    const issues: any[] = []
    const visited = new Set<number>()

    for (const item of allData) {
      if (item.parentId) {
        // Check if parent exists
        const parentExists = allData.some(d => d.id === item.parentId)
        if (!parentExists) {
          issues.push({
            type: 'missing_parent',
            itemId: item.id,
            itemName: item.name,
            description: `Parent ID ${item.parentId} not found`
          })
        }

        // Check for circular references
        const checkCircular = (currentId: number, path: Set<number>): boolean => {
          if (path.has(currentId)) return true

          const current = allData.find(d => d.id === currentId)
          if (!current || !current.parentId) return false

          path.add(currentId)
          return checkCircular(current.parentId, path)
        }

        if (checkCircular(item.id, new Set())) {
          issues.push({
            type: 'circular',
            itemId: item.id,
            itemName: item.name,
            description: 'Circular reference detected in parent-child relationship'
          })
        }
      }
    }

    return {
      valid: issues.length === 0,
      issues
    }
  }

  /**
   * Clear all cached data
   */
  static clearCache(): void {
    this.cache.clear()
  }

  /**
   * Get cache statistics
   */
  static getCacheStats(): CacheStats {
    return this.cache.getStats()
  }

  /**
   * Preload common reference data categories
   */
  static async preloadCommonCategories(categoryKeys: string[]): Promise<void> {
    const promises = categoryKeys.map(async categoryKey => {
      try {
        await this.getReferenceDataByCategory(categoryKey)
        await this.getRootItems(categoryKey)
      } catch (error) {
      }
    })

    await Promise.allSettled(promises)
  }
}

export default TenantReferenceDataService