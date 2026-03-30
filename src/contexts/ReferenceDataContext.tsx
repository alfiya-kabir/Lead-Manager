/**
 * Reference Data Context
 * Centralized state management for tenant reference data with caching and real-time updates
 */

import React, { createContext, useContext, useReducer, useCallback, useEffect, useMemo } from 'react'
import TenantReferenceDataService from '@/services/tenant-reference-data-service'
import type { TenantReferenceCategory, TenantReferenceData } from '@/types/reference-data'
import { useAuthStore } from '@/store/auth-store'

// ========================================
// TYPE DEFINITIONS
// ========================================

interface ReferenceDataState {
  categories: TenantReferenceCategory[]
  categoriesLoading: boolean
  categoriesError: string | null
  
  referenceData: Record<string, TenantReferenceData[]>
  referenceDataLoading: Record<string, boolean>
  referenceDataError: Record<string, string | null>
  
  hierarchicalData: Record<string, {
    roots: TenantReferenceData[]
    children: Record<number, TenantReferenceData[]>
  } | undefined>
  
  preloadedCategories: Set<string>
  initialized: boolean
  isLoading: boolean
  error: string | null

}

type ReferenceDataAction =
  | { type: 'SET_INITIALIZED'; payload: boolean }
  | { type: 'SET_CATEGORIES'; payload: TenantReferenceCategory[] }
  | { type: 'SET_CATEGORIES_LOADING'; payload: boolean }
  | { type: 'SET_CATEGORIES_ERROR'; payload: string | null }
  | { type: 'SET_REFERENCE_DATA'; payload: { categoryKey: string; data: TenantReferenceData[] } }
  | { type: 'SET_REFERENCE_DATA_LOADING'; payload: { categoryKey: string; loading: boolean } }
  | { type: 'SET_REFERENCE_DATA_ERROR'; payload: { categoryKey: string; error: string | null } }
  | { type: 'SET_HIERARCHICAL_ROOTS'; payload: { categoryKey: string; roots: TenantReferenceData[] } }
  | { type: 'SET_HIERARCHICAL_CHILDREN'; payload: { categoryKey: string; parentId: number; children: TenantReferenceData[] } }
  | { type: 'ADD_PRELOADED_CATEGORY'; payload: string }
  | { type: 'CLEAR_CACHE' }
  | { type: 'INVALIDATE_CATEGORY'; payload: string }

interface ReferenceDataContextValue {
  // State
  state: ReferenceDataState
  categories: TenantReferenceCategory[]
  isLoading: boolean
  error: string | null
  
  // Categories
  loadCategories: (options?: { force?: boolean }) => Promise<void>
  deleteCategory: (id: number, options?: { force?: boolean }) => Promise<void>
  getCategoriesByType: (hierarchical?: boolean) => TenantReferenceCategory[]
  
  // Reference Data
  loadReferenceData: (categoryKey: string, options?: { force?: boolean; search?: string }) => Promise<TenantReferenceData[]>
  getReferenceData: (categoryKey: string) => TenantReferenceData[]
  searchReferenceData: (categoryKey: string, searchTerm: string) => Promise<TenantReferenceData[]>
  
  // Hierarchical Data
  loadHierarchicalRoots: (categoryKey: string, options?: { force?: boolean }) => Promise<TenantReferenceData[]>
  loadHierarchicalChildren: (categoryKey: string, parentId: number, options?: { force?: boolean }) => Promise<TenantReferenceData[]>
  getHierarchicalRoots: (categoryKey: string) => TenantReferenceData[]
  getHierarchicalChildren: (categoryKey: string, parentId: number) => TenantReferenceData[]
  
  // Utilities
  preloadCategories: (categoryKeys: string[]) => Promise<void>
  clearCache: () => void
  invalidateCategory: (categoryKey: string) => void
  getCacheStats: () => any
  
  // Loading states
  isCategoryLoading: (categoryKey: string) => boolean
  hasError: (categoryKey?: string) => boolean
  getError: (categoryKey?: string) => string | null
}

// ========================================
// REDUCER
// ========================================

const initialState: ReferenceDataState = {
  categories: [],
  categoriesLoading: false,
  categoriesError: null,
  
  referenceData: {},
  referenceDataLoading: {},
  referenceDataError: {},
  
  hierarchicalData: {},
  
  preloadedCategories: new Set(),
  initialized: false,
  isLoading: false,
  error: null,
}

function referenceDataReducer(state: ReferenceDataState, action: ReferenceDataAction): ReferenceDataState {
  switch (action.type) {
    case 'SET_INITIALIZED':
      return { ...state, initialized: action.payload }
      
    case 'SET_CATEGORIES':
      return { ...state, categories: action.payload, categoriesError: null, error: null }
      
    case 'SET_CATEGORIES_LOADING':
      return { ...state, categoriesLoading: action.payload, isLoading: action.payload }
      
    case 'SET_CATEGORIES_ERROR':
      return { ...state, categoriesError: action.payload, categoriesLoading: false, error: action.payload }
      
    case 'SET_REFERENCE_DATA':
      return {
        ...state,
        referenceData: {
          ...state.referenceData,
          [action.payload.categoryKey]: action.payload.data
        },
        referenceDataError: {
          ...state.referenceDataError,
          [action.payload.categoryKey]: null
        }
      }
      
    case 'SET_REFERENCE_DATA_LOADING':
      return {
        ...state,
        referenceDataLoading: {
          ...state.referenceDataLoading,
          [action.payload.categoryKey]: action.payload.loading
        }
      }
      
    case 'SET_REFERENCE_DATA_ERROR':
      return {
        ...state,
        referenceDataError: {
          ...state.referenceDataError,
          [action.payload.categoryKey]: action.payload.error
        },
        referenceDataLoading: {
          ...state.referenceDataLoading,
          [action.payload.categoryKey]: false
        }
      }
      
    case 'SET_HIERARCHICAL_ROOTS': {
      const categoryData = state.hierarchicalData[action.payload.categoryKey] || { roots: [], children: {} };
      return {
        ...state,
        hierarchicalData: {
          ...state.hierarchicalData,
          [action.payload.categoryKey]: {
            ...categoryData,
            roots: action.payload.roots
          }
        }
      }
    }
      
    case 'SET_HIERARCHICAL_CHILDREN': {
      const categoryData = state.hierarchicalData[action.payload.categoryKey] || { roots: [], children: {} }
      return {
        ...state,
        hierarchicalData: {
          ...state.hierarchicalData,
          [action.payload.categoryKey]: {
            ...categoryData,
            children: {
              ...categoryData.children,
              [action.payload.parentId]: action.payload.children
            }
          }
        }
      }
    }
      
    case 'ADD_PRELOADED_CATEGORY':
      return {
        ...state,
        preloadedCategories: new Set([...state.preloadedCategories, action.payload])
      }
      
    case 'CLEAR_CACHE':
      return {
        ...initialState,
        categories: state.categories, // Keep categories as they're tenant-scoped
        initialized: state.initialized
      }
      
    case 'INVALIDATE_CATEGORY':
      const newState = { ...state }
      delete newState.referenceData[action.payload]
      delete newState.referenceDataLoading[action.payload]
      delete newState.referenceDataError[action.payload]
      delete newState.hierarchicalData[action.payload]
      newState.preloadedCategories = new Set(
        [...newState.preloadedCategories].filter(key => key !== action.payload)
      )
      return newState
      
    default:
      return state
  }
}

// ========================================
// CONTEXT CREATION
// ========================================

const ReferenceDataContext = createContext<ReferenceDataContextValue | null>(null)

// ========================================
// PROVIDER COMPONENT
// ========================================

interface ReferenceDataProviderProps {
  children: React.ReactNode
  autoLoadCategories?: boolean
  preloadCommonCategories?: string[]
}

export const ReferenceDataProvider: React.FC<ReferenceDataProviderProps> = ({
  children,
  autoLoadCategories = true,
  preloadCommonCategories = ['COUNTRY', 'INDUSTRY', 'LEAD_SOURCE']
}) => {
  const [state, dispatch] = useReducer(referenceDataReducer, initialState)
  const { user } = useAuthStore()

  // ========================================
  // CATEGORY OPERATIONS
  // ========================================

  const loadCategories = useCallback(async (options: { force?: boolean } = {}) => {
    if (!state.initialized) return
    
    if (!options.force && state.categories.length > 0) return

    dispatch({ type: 'SET_CATEGORIES_LOADING', payload: true })
    
    try {
      const categories = await TenantReferenceDataService.getCategories({
        useCache: !options.force
      })
      dispatch({ type: 'SET_CATEGORIES', payload: categories })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load categories'
      dispatch({ type: 'SET_CATEGORIES_ERROR', payload: errorMessage })
    } finally {
      dispatch({ type: 'SET_CATEGORIES_LOADING', payload: false })
    }
  }, [state.initialized, state.categories.length])

  const getCategoriesByType = useCallback((hierarchical?: boolean) => {
    if (hierarchical === undefined) return state.categories
    return state.categories.filter(cat => cat.hierarchical === hierarchical)
  }, [state.categories])

  const deleteCategory = useCallback(async (id: number, _options?: { force?: boolean }) => {
    if (!state.initialized) return;

    dispatch({ type: 'SET_CATEGORIES_LOADING', payload: true });
    try {
      await TenantReferenceDataService.deleteCategory(id);
      await loadCategories({ force: true });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete category';
      dispatch({ type: 'SET_CATEGORIES_ERROR', payload: errorMessage });
    }
  }, [state.initialized, loadCategories]);

  // ========================================
  // REFERENCE DATA OPERATIONS
  // ========================================

  const loadReferenceData = useCallback(async (
    categoryKey: string,
    options: { force?: boolean; search?: string } = {}
  ): Promise<TenantReferenceData[]> => {
    if (!state.initialized) return []

    const cacheKey = options.search ? `${categoryKey}_search_${options.search}` : categoryKey
    
    if (!options.force && !options.search && state.referenceData[categoryKey]) {
      return state.referenceData[categoryKey]
    }

    dispatch({ type: 'SET_REFERENCE_DATA_LOADING', payload: { categoryKey: cacheKey, loading: true } })
    
    try {
      const data = await TenantReferenceDataService.getReferenceDataByCategory(categoryKey, {
        search: options.search,
        useCache: !options.force && !options.search
      })
      
      if (!options.search) {
        dispatch({ type: 'SET_REFERENCE_DATA', payload: { categoryKey, data } })
      }
      
      return data
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load reference data'
      dispatch({ type: 'SET_REFERENCE_DATA_ERROR', payload: { categoryKey: cacheKey, error: errorMessage } })
      return []
    } finally {
      dispatch({ type: 'SET_REFERENCE_DATA_LOADING', payload: { categoryKey: cacheKey, loading: false } })
    }
  }, [state.initialized, state.referenceData])

  const getReferenceData = useCallback((categoryKey: string): TenantReferenceData[] => {
    return state.referenceData[categoryKey] || []
  }, [state.referenceData])

  const searchReferenceData = useCallback(async (
    categoryKey: string,
    searchTerm: string
  ): Promise<TenantReferenceData[]> => {
    if (!searchTerm.trim()) {
      return getReferenceData(categoryKey)
    }
    
    return loadReferenceData(categoryKey, { search: searchTerm })
  }, [loadReferenceData, getReferenceData])

  // ========================================
  // HIERARCHICAL DATA OPERATIONS
  // ========================================

  const loadHierarchicalRoots = useCallback(async (
    categoryKey: string,
    options: { force?: boolean } = {}
  ): Promise<TenantReferenceData[]> => {
    if (!state.initialized) return []

    const existingRoots = state.hierarchicalData[categoryKey]?.roots
    if (!options.force && existingRoots) {
      return existingRoots
    }

    try {
      const roots = await TenantReferenceDataService.getRootItems(categoryKey, !options.force)
      dispatch({ type: 'SET_HIERARCHICAL_ROOTS', payload: { categoryKey, roots } })
      return roots
    } catch (error) {
      return []
    }
  }, [state.initialized, state.hierarchicalData])

  const loadHierarchicalChildren = useCallback(async (
    categoryKey: string,
    parentId: number,
    options: { force?: boolean } = {}
  ): Promise<TenantReferenceData[]> => {
    if (!state.initialized) return []

    const existingChildren = state.hierarchicalData[categoryKey]?.children[parentId]
    if (!options.force && existingChildren) {
      return existingChildren
    }

    try {
      const children = await TenantReferenceDataService.getChildrenByParentId(
        categoryKey,
        parentId,
        !options.force
      )
      dispatch({ 
        type: 'SET_HIERARCHICAL_CHILDREN', 
        payload: { categoryKey, parentId, children } 
      })
      return children
    } catch (error) {
      return []
    }
  }, [state.initialized, state.hierarchicalData])

  const getHierarchicalRoots = useCallback((categoryKey: string): TenantReferenceData[] => {
    return state.hierarchicalData[categoryKey]?.roots || []
  }, [state.hierarchicalData])

  const getHierarchicalChildren = useCallback((categoryKey: string, parentId: number): TenantReferenceData[] => {
    return state.hierarchicalData[categoryKey]?.children[parentId] || []
  }, [state.hierarchicalData])

  // ========================================
  // UTILITY OPERATIONS
  // ========================================

  const preloadCategories = useCallback(async (categoryKeys: string[]) => {
    if (!state.initialized) return

    const promises = categoryKeys
      .filter(key => !state.preloadedCategories.has(key))
      .map(async categoryKey => {
        try {
          // Load basic reference data
          await loadReferenceData(categoryKey)
          
          // For hierarchical categories, also load roots
          const category = state.categories.find(cat => cat.categoryKey === categoryKey)
          if (category?.hierarchical) {
            await loadHierarchicalRoots(categoryKey)
          }
          
          dispatch({ type: 'ADD_PRELOADED_CATEGORY', payload: categoryKey })
        } catch (error) {
        }
      })

    await Promise.allSettled(promises)
  }, [state.initialized, state.preloadedCategories, state.categories, loadReferenceData, loadHierarchicalRoots])

  const clearCache = useCallback(() => {
    TenantReferenceDataService.clearCache()
    dispatch({ type: 'CLEAR_CACHE' })
  }, [])

  const invalidateCategory = useCallback((categoryKey: string) => {
    TenantReferenceDataService.clearCache() // Service-level cache invalidation
    dispatch({ type: 'INVALIDATE_CATEGORY', payload: categoryKey })
  }, [])

  const getCacheStats = useCallback(() => {
    return {
      service: TenantReferenceDataService.getCacheStats(),
      context: {
        categoriesCount: state.categories.length,
        referenceDataKeys: Object.keys(state.referenceData),
        hierarchicalDataKeys: Object.keys(state.hierarchicalData),
        preloadedCategories: Array.from(state.preloadedCategories)
      }
    }
  }, [state])

  // Initialize tenant context when user changes
  useEffect(() => {
    if (user?.tenantId) {
      TenantReferenceDataService.setTenantId(user.tenantId)
      dispatch({ type: 'SET_INITIALIZED', payload: true })
      
      if (autoLoadCategories) {
        loadCategories()
      }
    } else {
      dispatch({ type: 'SET_INITIALIZED', payload: false })
    }
  }, [user?.tenantId, autoLoadCategories, loadCategories])

  // Preload common categories after initialization
  useEffect(() => {
    if (state.initialized && preloadCommonCategories.length > 0) {
      preloadCategories(preloadCommonCategories)
    }
  }, [state.initialized, preloadCommonCategories, preloadCategories])

  // ========================================
  // LOADING AND ERROR HELPERS
  // ========================================

  const isCategoryLoading = useCallback((categoryKey: string): boolean => {
    if (state.referenceDataLoading[categoryKey]) return true;
    const searchKeyPrefix = `${categoryKey}_search_`;
    return Object.keys(state.referenceDataLoading).some(
      key => key.startsWith(searchKeyPrefix) && state.referenceDataLoading[key]
    );
  }, [state.referenceDataLoading])

  const hasError = useCallback((categoryKey?: string): boolean => {
    if (categoryKey) {
      if (state.referenceDataError[categoryKey]) return true;
      const searchKeyPrefix = `${categoryKey}_search_`;
      return Object.keys(state.referenceDataError).some(
        key => key.startsWith(searchKeyPrefix) && !!state.referenceDataError[key]
      );
    }
    return !!state.categoriesError || Object.values(state.referenceDataError).some(error => !!error)
  }, [state.categoriesError, state.referenceDataError])

  const getError = useCallback((categoryKey?: string): string | null => {
    if (categoryKey) {
      const error = state.referenceDataError[categoryKey];
      if (error) return error;

      const searchKeyPrefix = `${categoryKey}_search_`;
      const searchErrorKey = Object.keys(state.referenceDataError).find(
        key => key.startsWith(searchKeyPrefix) && state.referenceDataError[key]
      );
      return searchErrorKey ? state.referenceDataError[searchErrorKey] : null;
    }
    return state.categoriesError
  }, [state.categoriesError, state.referenceDataError])

  // ========================================
  // CONTEXT VALUE
  // ========================================

  const contextValue = useMemo<ReferenceDataContextValue>(() => ({
    // State
    state,
    categories: state.categories || [],
    isLoading: state.isLoading,  
    error: state.error,           
    deleteCategory,
    
    // Categories
    loadCategories,
    getCategoriesByType,
    
    // Reference Data
    loadReferenceData,
    getReferenceData,
    searchReferenceData,
    
    // Hierarchical Data
    loadHierarchicalRoots,
    loadHierarchicalChildren,
    getHierarchicalRoots,
    getHierarchicalChildren,
    
    // Utilities
    preloadCategories,
    clearCache,
    invalidateCategory,
    getCacheStats,
    
    // Loading states
    isCategoryLoading,
    hasError,
    getError
  }), [
    state,
    loadCategories,
    getCategoriesByType,
    deleteCategory,
    loadReferenceData,
    getReferenceData,
    searchReferenceData,
    loadHierarchicalRoots,
    loadHierarchicalChildren,
    getHierarchicalRoots,
    getHierarchicalChildren,
    preloadCategories,
    clearCache,
    invalidateCategory,
    getCacheStats,
    isCategoryLoading,
    hasError,
    getError
  ])

  return (
    <ReferenceDataContext.Provider value={contextValue}>
      {children}
    </ReferenceDataContext.Provider>
  )
}

// ========================================
// HOOK
// ========================================

export const useReferenceData = (): ReferenceDataContextValue => {
  const context = useContext(ReferenceDataContext)
  if (!context) {
    throw new Error('useReferenceData must be used within a ReferenceDataProvider')
  }
  return context
}

export default ReferenceDataContext