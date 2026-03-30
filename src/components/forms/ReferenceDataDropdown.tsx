/**
 * Reference Data Dropdown Component
 * Intelligent dropdown component that loads tenant-specific reference data with search and virtualization
 */

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown, Search, Loader2, AlertCircle, Check } from 'lucide-react'
import { useReferenceData } from '@/contexts/ReferenceDataContext'
import type { TenantReferenceData } from '@/types/reference-data'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'

// ========================================
// TYPE DEFINITIONS
// ========================================

interface ReferenceDataDropdownProps {
  categoryKey: string
  value?: string | number | Record<string, any> | null
  onChange: (value: string | number | null, item?: TenantReferenceData) => void
  placeholder?: string
  disabled?: boolean
  required?: boolean
  error?: string
  className?: string
  
  // Display options
  displayProperty?: 'name' | 'itemKey' | 'custom'
  customDisplayFn?: (item: TenantReferenceData) => string
  valueProperty?: 'id' | 'itemKey'
  
  // Behavior options
  searchable?: boolean
  clearable?: boolean
  autoload?: boolean
  showError?: boolean
  
  // Performance options
  virtualized?: boolean
  maxHeight?: number
  searchDelay?: number
  
  // Event handlers
  onSearchChange?: (searchTerm: string) => void
  onFocus?: () => void
  onBlur?: () => void
  onLoadError?: (error: string) => void
}

interface VirtualizedListProps {
  items: TenantReferenceData[]
  itemHeight: number
  maxHeight: number
  onSelect: (item: TenantReferenceData) => void
  selectedValue?: string | number | Record<string, any> | null
  displayFn: (item: TenantReferenceData) => string
  getValueFn: (item: TenantReferenceData) => string | number
}

// ========================================
// VIRTUALIZED LIST COMPONENT
// ========================================

const VirtualizedList: React.FC<VirtualizedListProps> = ({
  items,
  itemHeight,
  maxHeight,
  onSelect,
  selectedValue,
  displayFn,
  getValueFn
}) => {
  const [scrollTop, setScrollTop] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  const visibleItemCount = Math.ceil(maxHeight / itemHeight)
  const startIndex = Math.floor(scrollTop / itemHeight)
  const endIndex = Math.min(startIndex + visibleItemCount + 1, items.length)
  const visibleItems = items.slice(startIndex, endIndex)

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop)
  }, [])

  return (
    <div
      ref={containerRef}
      className="overflow-auto border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
      style={{ maxHeight }}
      onScroll={handleScroll}
    >
      <div style={{ height: items.length * itemHeight, position: 'relative' }}>
        <div
          style={{
            transform: `translateY(${startIndex * itemHeight}px)`,
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0
          }}
        >
          {visibleItems.map((item, index) => {
            const actualIndex = startIndex + index
            const value = getValueFn(item)
            const isSelected = selectedValue === value
            
            return (
              <div
                key={`${item.id}-${actualIndex}`}
                className={`
                  px-3 py-2 cursor-pointer flex items-center justify-between
                  hover:bg-gray-50 dark:hover:bg-gray-700
                  ${isSelected ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' : ''}
                `}
                style={{ height: itemHeight }}
                onClick={() => onSelect(item)}
              >
                <span className="truncate">{displayFn(item)}</span>
                {isSelected && <Check className="w-4 h-4 ml-2 flex-shrink-0" />}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ========================================
// SEARCH INPUT COMPONENT
// ========================================

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder: string
  disabled: boolean
  onClear: () => void
}

const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder,
  disabled,
  onClear
}) => {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
      <Input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="pl-10 pr-8"
      />
      {value && (
        <button
          type="button"
          onClick={onClear}
          className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          ×
        </button>
      )}
    </div>
  )
}

// ========================================
// MAIN COMPONENT
// ========================================

export const ReferenceDataDropdown: React.FC<ReferenceDataDropdownProps> = ({
  categoryKey,
  value,
  onChange,
  placeholder = 'Select an option...',
  disabled = false,
  required = false,
  error,
  className = '',
  
  // Display options
  displayProperty = 'name',
  customDisplayFn,
  valueProperty = 'id',
  
  // Behavior options
  searchable = true,
  clearable = true,
  autoload = true,
  showError = true,
  
  // Performance options
  virtualized = true,
  maxHeight = 200,
  searchDelay = 300,
  
  // Event handlers
  onSearchChange,
  onFocus,
  onBlur,
  onLoadError
}) => {
  const { t } = useTranslation()
  const {
    loadReferenceData,
    getReferenceData,
    searchReferenceData,
    isCategoryLoading,
    getError,
    hasError
  } = useReferenceData()

  // Local state
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState<TenantReferenceData[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [loadAttempted, setLoadAttempted] = useState(false)

  // Refs
  const searchTimeoutRef = useRef<NodeJS.Timeout>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // ========================================
  // DATA LOADING
  // ========================================

  // Load reference data on mount or when category changes
  useEffect(() => {
    if (autoload && categoryKey && !loadAttempted) {
      setLoadAttempted(true)
      loadReferenceData(categoryKey).catch(error => {
        onLoadError?.(error.message)
      })
    }
  }, [categoryKey, autoload, loadAttempted, loadReferenceData, onLoadError])

  // ========================================
  // SEARCH HANDLING
  // ========================================

  const handleSearch = useCallback(async (searchValue: string) => {
    if (!searchValue.trim()) {
      setSearchResults([])
      setIsSearching(false)
      return
    }

    setIsSearching(true)
    onSearchChange?.(searchValue)

    try {
      const results = await searchReferenceData(categoryKey, searchValue)
      setSearchResults(results)
    } catch (error) {
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }, [categoryKey, searchReferenceData, onSearchChange])

  // Debounced search
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }

    if (searchTerm) {
      searchTimeoutRef.current = setTimeout(() => {
        handleSearch(searchTerm)
      }, searchDelay)
    } else {
      setSearchResults([])
      setIsSearching(false)
    }

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [searchTerm, handleSearch, searchDelay])

  // ========================================
  // DATA PROCESSING
  // ========================================

  const allItems = useMemo(() => {
    return searchTerm ? searchResults : getReferenceData(categoryKey)
  }, [searchTerm, searchResults, getReferenceData, categoryKey])

  const displayFn = useCallback((item: TenantReferenceData): string => {
    if (customDisplayFn) return customDisplayFn(item)
    return item[displayProperty] || item.name
  }, [customDisplayFn, displayProperty])

  const getValueFn = useCallback((item: TenantReferenceData): string | number => {
    return item[valueProperty]
  }, [valueProperty])

  const selectedItem = useMemo(() => {
    if (!value) return null
    return allItems.find(item => getValueFn(item) === value) || null
  }, [value, allItems, getValueFn])

  // ========================================
  // EVENT HANDLERS
  // ========================================

  const handleSelect = useCallback((item: TenantReferenceData) => {
    const itemValue = getValueFn(item)
    onChange(itemValue, item)
    setIsOpen(false)
    setSearchTerm('')
    setSearchResults([])
  }, [onChange, getValueFn])

  const handleClear = useCallback(() => {
    onChange(null)
    setSearchTerm('')
    setSearchResults([])
  }, [onChange])

  const handleToggle = useCallback(() => {
    if (disabled) return
    
    setIsOpen(!isOpen)
    
    if (!isOpen) {
      onFocus?.()
      // Load data if not loaded yet
      if (!loadAttempted) {
        setLoadAttempted(true)
        loadReferenceData(categoryKey).catch(error => {
          onLoadError?.(error.message)
        })
      }
    } else {
      onBlur?.()
    }
  }, [disabled, isOpen, onFocus, onBlur, loadAttempted, loadReferenceData, categoryKey, onLoadError])

  const handleSearchInputChange = useCallback((newSearchTerm: string) => {
    setSearchTerm(newSearchTerm)
  }, [])

  const handleSearchClear = useCallback(() => {
    setSearchTerm('')
    setSearchResults([])
  }, [])

  // ========================================
  // LOADING AND ERROR STATES
  // ========================================

  const isLoading = isCategoryLoading(categoryKey) || isSearching
  const categoryError = getError(categoryKey)
  const hasErrorState = hasError(categoryKey)

  // ========================================
  // RENDER
  // ========================================

  // For simple non-searchable dropdowns, use the existing Select component
  if (!searchable && !virtualized && allItems.length < 50) {
    return (
      <div className={className}>
        <Select 
          value={value?.toString() || ''} 
          onValueChange={(newValue) => {
            if (!newValue && clearable) {
              onChange(null)
              return
            }
            const item = allItems.find(item => getValueFn(item).toString() === newValue)
            if (item) {
              onChange(getValueFn(item), item)
            }
          }}
          disabled={disabled}
        >
          <SelectTrigger className={error ? 'border-red-500' : ''}>
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {clearable && value && (
              <SelectItem value="">
                <span className="text-gray-500">{t('common.clear')}</span>
              </SelectItem>
            )}
            {isLoading ? (
              <div className="px-3 py-2 text-center text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                <span className="ml-2">{t('common.loading')}</span>
              </div>
            ) : hasErrorState ? (
              <div className="px-3 py-2 text-center text-red-500">
                <AlertCircle className="w-4 h-4 mx-auto" />
                <span className="ml-2">{categoryError}</span>
              </div>
            ) : allItems.length === 0 ? (
              <div className="px-3 py-2 text-center text-gray-500">
                {t('common.noOptions')}
              </div>
            ) : (
              allItems.map(item => (
                <SelectItem key={getValueFn(item)} value={getValueFn(item).toString()}>
                  {displayFn(item)}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
        
        {showError && error && (
          <div className="mt-1 text-sm text-red-600 flex items-center">
            <AlertCircle className="w-4 h-4 mr-1" />
            {error}
          </div>
        )}
      </div>
    )
  }

  // For searchable or virtualized dropdowns, use custom implementation
  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        className={`
          w-full px-3 py-2 text-left bg-white dark:bg-gray-800 border rounded-md
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
          disabled:opacity-50 disabled:cursor-not-allowed
          flex items-center justify-between
          ${error ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}
          ${isOpen ? 'ring-2 ring-blue-500 border-blue-500' : ''}
        `}
      >
        <span className={`truncate ${selectedItem ? '' : 'text-gray-500'}`}>
          {selectedItem ? displayFn(selectedItem) : placeholder}
        </span>
        <div className="flex items-center space-x-2">
          {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
          {clearable && value && !disabled && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                handleClear()
              }}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          )}
          <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {/* Dropdown Content */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg">
          {/* Search Input */}
          {searchable && (
            <div className="p-2 border-b border-gray-200 dark:border-gray-700">
              <SearchInput
                value={searchTerm}
                onChange={handleSearchInputChange}
                placeholder={t('common.search')}
                disabled={disabled}
                onClear={handleSearchClear}
              />
            </div>
          )}

          {/* Options List */}
          <div>
            {isLoading ? (
              <div className="px-3 py-2 text-center text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                <div className="mt-1">{t('common.loading')}</div>
              </div>
            ) : hasErrorState ? (
              <div className="px-3 py-2 text-center text-red-500">
                <AlertCircle className="w-4 h-4 mx-auto" />
                <div className="mt-1">{categoryError}</div>
              </div>
            ) : allItems.length === 0 ? (
              <div className="px-3 py-2 text-center text-gray-500">
                {searchTerm ? t('common.noSearchResults') : t('common.noOptions')}
              </div>
            ) : virtualized && allItems.length > 50 ? (
              <VirtualizedList
                items={allItems}
                itemHeight={40}
                maxHeight={maxHeight}
                onSelect={handleSelect}
                selectedValue={value}
                displayFn={displayFn}
                getValueFn={getValueFn}
              />
            ) : (
              <div className="max-h-60 overflow-auto">
                {allItems.map(item => {
                  const itemValue = getValueFn(item)
                  const isSelected = value === itemValue
                  
                  return (
                    <div
                      key={itemValue}
                      className={`
                        px-3 py-2 cursor-pointer flex items-center justify-between
                        hover:bg-gray-50 dark:hover:bg-gray-700
                        ${isSelected ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' : ''}
                      `}
                      onClick={() => handleSelect(item)}
                    >
                      <span className="truncate">{displayFn(item)}</span>
                      {isSelected && <Check className="w-4 h-4 ml-2 flex-shrink-0" />}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Error Message */}
      {showError && error && (
        <div className="mt-1 text-sm text-red-600 flex items-center">
          <AlertCircle className="w-4 h-4 mr-1" />
          {error}
        </div>
      )}
    </div>
  )
}

export default ReferenceDataDropdown