/**
 * Hierarchical Dropdown Component
 * Cascading dropdown system for hierarchical reference data (Country → State → City)
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown, MapPin, Building, Globe, AlertCircle } from 'lucide-react'
import { useReferenceData } from '@/contexts/ReferenceDataContext'
import type { TenantReferenceData, HierarchyLevel, HierarchicalSelection } from '@/types/reference-data'
import ReferenceDataDropdown from './ReferenceDataDropdown'

// ========================================
// TYPE DEFINITIONS
// ========================================

// HierarchyLevel and HierarchicalSelection are now imported from types

interface HierarchicalDropdownProps {
  // Configuration
  levels: HierarchyLevel[]
  
  // Values (can be partial - missing levels will be cleared)
  values: (string | number | null | Record<string, any> | undefined)[]
  
  // Event handlers
  onChange: (selections: HierarchicalSelection[]) => void
  onLevelChange?: (level: number, value: string | number | null, item?: TenantReferenceData) => void
  
  // Validation
  errors?: Array<string | undefined>
  required?: boolean
  disabled?: boolean
  
  // Display options
  layout?: 'vertical' | 'horizontal' | 'grid'
  showPath?: boolean
  showIcons?: boolean
  
  // Behavior
  clearDependentLevels?: boolean
  validateHierarchy?: boolean
  
  // Styling
  className?: string
  levelClassName?: string
  
  // Performance
  preloadChildren?: boolean
}

interface LevelDropdownProps {
  level: number
  config: HierarchyLevel
  value: string | number | null | undefined | Record<string, any>
  parentValue: string | number | null | undefined | Record<string, any>
  onChange: (value: string | number | null, item?: TenantReferenceData) => void
  error?: string
  disabled: boolean
  preloadChildren: boolean
}

// ========================================
// LEVEL DROPDOWN COMPONENT
// ========================================

const LevelDropdown: React.FC<LevelDropdownProps> = ({
  level,
  config,
  value,
  parentValue,
  onChange,
  error,
  disabled,
  preloadChildren
}) => {
  const { t } = useTranslation()
  const {
    loadHierarchicalRoots,
    loadHierarchicalChildren,
    getHierarchicalRoots,
    getHierarchicalChildren,
    isCategoryLoading
  } = useReferenceData()

  const [items, setItems] = useState<TenantReferenceData[]>([])
  const [loading, setLoading] = useState(false)

  // Load data based on level and parent selection
  useEffect(() => {
    const loadData = async () => {
      if (disabled) return

      setLoading(true)
      try {
        let data: TenantReferenceData[] = []
        
        if (level === 0) {
          // Root level - load root items
          data = await loadHierarchicalRoots(config.categoryKey)
        } else if (parentValue) {
          // Child level - load children of parent
          data = await loadHierarchicalChildren(config.categoryKey, Number(parentValue))
        }
        
        setItems(data)
        
        // Preload children if requested and we have items
        if (preloadChildren && data.length > 0) {
          const preloadPromises = data.map(item => 
            loadHierarchicalChildren(config.categoryKey, item.id).catch(() => {})
          )
          Promise.allSettled(preloadPromises)
        }
      } catch (error) {
        setItems([])
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [
    level, 
    parentValue, 
    config.categoryKey, 
    disabled, 
    preloadChildren,
    loadHierarchicalRoots,
    loadHierarchicalChildren
  ])

  // If parent value changes and current value is not in new items, clear it
  useEffect(() => {
    if (value && items.length > 0) {
      const valueExists = items.some(item => item.id === value || item.itemKey === value)
      if (!valueExists) {
        onChange(null)
      }
    }
  }, [items, value, onChange])

  const handleChange = useCallback((newValue: string | number | null, item?: TenantReferenceData) => {
    onChange(newValue, item)
  }, [onChange])

  const isDisabled = disabled || (level > 0 && !parentValue) || loading

  return (
    <div className="space-y-2">
      <div className="flex items-center space-x-2">
        {config.icon && (
          <div className="text-gray-500 flex-shrink-0">
            {config.icon}
          </div>
        )}
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {config.label}
          {config.required && <span className="text-red-500 ml-1">*</span>}
        </label>
      </div>
      
      <ReferenceDataDropdown
        categoryKey={config.categoryKey}
        value={value}
        onChange={handleChange}
        placeholder={config.placeholder}
        disabled={isDisabled}
        required={config.required}
        error={error}
        autoload={false} // We handle loading manually
        searchable={items.length > 10}
        virtualized={items.length > 50}
        showError={true}
      />
      
      {level > 0 && !parentValue && (
        <div className="text-xs text-gray-500 flex items-center">
          <AlertCircle className="w-3 h-3 mr-1" />
          {t('forms.selectParentFirst')}
        </div>
      )}
    </div>
  )
}

// ========================================
// PATH DISPLAY COMPONENT
// ========================================

interface PathDisplayProps {
  selections: HierarchicalSelection[]
  levels: HierarchyLevel[]
  separator?: string
  showIcons?: boolean
}

const PathDisplay: React.FC<PathDisplayProps> = ({
  selections,
  levels,
  separator = ' › ',
  showIcons = true
}) => {
  const pathSegments = selections.map((selection, index) => ({
    ...selection,
    config: levels[index]
  }))

  if (pathSegments.length === 0) return null

  return (
    <div className="mt-2 p-2 bg-gray-50 dark:bg-gray-800 rounded border text-sm">
      <div className="text-xs text-gray-500 mb-1">Selected Path:</div>
      <div className="flex items-center flex-wrap">
        {pathSegments.map((segment, index) => (
          <React.Fragment key={index}>
            {index > 0 && (
              <span className="text-gray-400 mx-1">{separator}</span>
            )}
            <div className="flex items-center">
              {showIcons && segment.config.icon && (
                <span className="mr-1 text-gray-500">{segment.config.icon}</span>
              )}
              <span className="font-medium">{segment.item.name}</span>
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}

// ========================================
// MAIN COMPONENT
// ========================================

export const HierarchicalDropdown: React.FC<HierarchicalDropdownProps> = ({
  levels,
  values,
  onChange,
  onLevelChange,
  errors = [],
  required = false,
  disabled = false,
  layout = 'vertical',
  showPath = true,
  showIcons = true,
  clearDependentLevels = true,
  validateHierarchy = true,
  className = '',
  levelClassName = '',
  preloadChildren = false
}) => {
  const { t } = useTranslation()
  
  // Internal state for selections
  const [selections, setSelections] = useState<HierarchicalSelection[]>([])

  // Ensure values array matches levels length
  const normalizedValues = useMemo(() => {
    const result = [...values]
    while (result.length < levels.length) {
      result.push(null)
    }
    return result.slice(0, levels.length)
  }, [values, levels.length])

  // Update selections when values change
  useEffect(() => {
    const newSelections: HierarchicalSelection[] = []
    
    normalizedValues.forEach((value, index) => {
      if (value) {
        // This is a simplified approach - in a real implementation,
        // we'd need to fetch the item details to build the proper selection
        newSelections.push({
          level: index,
          value,
          item: { 
            id: typeof value === 'number' ? value : parseInt(value.toString()),
            name: `Level ${index} Selection`,
            itemKey: value.toString()
          } as TenantReferenceData,
          path: newSelections.map(s => s.item.name).concat(`Level ${index} Selection`)
        })
      }
    })
    
    setSelections(newSelections)
  }, [normalizedValues])

  // Handle level change
  const handleLevelChange = useCallback((
    level: number,
    value: string | number | null,
    item?: TenantReferenceData
  ) => {
    const newValues = [...normalizedValues]
    
    if (value && item) {
      // Set the value for this level
      newValues[level] = value
      
      // Create new selection
      const newSelection: HierarchicalSelection = {
        level,
        value,
        item,
        path: selections.slice(0, level).map(s => s.item.name).concat(item.name)
      }
      
      // Update selections up to this level
      const newSelections = [...selections.slice(0, level), newSelection]
      
      if (clearDependentLevels) {
        // Clear dependent levels
        for (let i = level + 1; i < newValues.length; i++) {
          newValues[i] = null
        }
      }
      
      setSelections(newSelections)
      onChange(newSelections)
      onLevelChange?.(level, value, item)
    } else {
      // Clear this level and all dependent levels
      for (let i = level; i < newValues.length; i++) {
        newValues[i] = null
      }
      
      const newSelections = selections.slice(0, level)
      setSelections(newSelections)
      onChange(newSelections)
      onLevelChange?.(level, null)
    }
  }, [normalizedValues, selections, clearDependentLevels, onChange, onLevelChange])

  // Validation
  const validationErrors = useMemo(() => {
    const errs: string[] = []
    
    if (validateHierarchy) {
      // Check that each level has a value if the next level has a value
      for (let i = 0; i < normalizedValues.length - 1; i++) {
        if (!normalizedValues[i] && normalizedValues[i + 1]) {
          errs.push(`${levels[i].label} is required when ${levels[i + 1].label} is selected`)
        }
      }
    }
    
    if (required) {
      const hasAnyValue = normalizedValues.some(v => v !== null)
      if (!hasAnyValue) {
        errs.push('At least one selection is required')
      }
    }
    
    return errs
  }, [normalizedValues, levels, validateHierarchy, required])

  // Layout classes
  const getLayoutClasses = () => {
    switch (layout) {
      case 'horizontal':
        return 'flex space-x-4 overflow-x-auto'
      case 'grid':
        return `grid grid-cols-1 md:grid-cols-${Math.min(levels.length, 3)} gap-4`
      default:
        return 'space-y-4'
    }
  }

  return (
    <div className={`hierarchical-dropdown ${className}`}>
      {/* Levels */}
      <div className={`${getLayoutClasses()}`}>
        {levels.map((levelConfig, index) => (
          <div
            key={`${levelConfig.categoryKey}-${index}`}
            className={`flex-shrink-0 ${layout === 'horizontal' ? 'min-w-0 w-64' : ''} ${levelClassName}`}
          >
            <LevelDropdown
              level={index}
              config={levelConfig}
              value={normalizedValues[index]}
              parentValue={index > 0 ? normalizedValues[index - 1] : null}
              onChange={(value, item) => handleLevelChange(index, value, item)}
              error={errors[index]}
              disabled={disabled}
              preloadChildren={preloadChildren}
            />
          </div>
        ))}
      </div>

      {/* Path Display */}
      {showPath && selections.length > 0 && (
        <PathDisplay
          selections={selections}
          levels={levels}
          showIcons={showIcons}
        />
      )}

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div className="mt-2 space-y-1">
          {validationErrors.map((error, index) => (
            <div key={index} className="text-sm text-red-600 flex items-center">
              <AlertCircle className="w-4 h-4 mr-1" />
              {error}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ========================================
// PRESET CONFIGURATIONS
// ========================================

export const GEOGRAPHIC_HIERARCHY: HierarchyLevel[] = [
  {
    categoryKey: 'COUNTRY',
    label: 'Country',
    placeholder: 'Select country...',
    icon: <Globe className="w-4 h-4" />,
    required: true
  },
  {
    categoryKey: 'STATE',
    label: 'State/Province',
    placeholder: 'Select state...',
    icon: <MapPin className="w-4 h-4" />
  },
  {
    categoryKey: 'CITY',
    label: 'City',
    placeholder: 'Select city...',
    icon: <Building className="w-4 h-4" />
  }
]

export const INDUSTRY_HIERARCHY: HierarchyLevel[] = [
  {
    categoryKey: 'INDUSTRY_SECTOR',
    label: 'Industry Sector',
    placeholder: 'Select sector...',
    required: true
  },
  {
    categoryKey: 'INDUSTRY_CATEGORY',
    label: 'Industry Category',
    placeholder: 'Select category...'
  },
  {
    categoryKey: 'INDUSTRY_SUBCATEGORY',
    label: 'Industry Subcategory',
    placeholder: 'Select subcategory...'
  }
]

// ========================================
// HELPER HOOKS
// ========================================

/**
 * Hook for managing geographic hierarchical selections
 */
export const useGeographicHierarchy = (
  initialValues: (string | number | Record<string, any> | null | undefined)[] = [null, null, null]
) => {
  const [values, setValues] = useState(initialValues)
  const [selections, setSelections] = useState<HierarchicalSelection[]>([])

  const handleChange = useCallback((newSelections: HierarchicalSelection[]) => {
    const newValues = GEOGRAPHIC_HIERARCHY.map((_, index) => {
      const selection = newSelections.find(s => s.level === index)
      return selection ? selection.value : null
    })
    
    setValues(newValues)
    setSelections(newSelections)
  }, [])

  const getLocation = useCallback(() => {
    const country = selections.find(s => s.level === 0)
    const state = selections.find(s => s.level === 1)
    const city = selections.find(s => s.level === 2)
    
    return {
      country: country?.item || null,
      state: state?.item || null,
      city: city?.item || null,
      fullPath: selections.map(s => s.item.name).join(', ')
    }
  }, [selections])

  return {
    values,
    selections,
    handleChange,
    getLocation,
    isComplete: () => selections.length >= 1 && selections[0] // At least country selected
  }
}

/**
 * Hook for managing industry hierarchical selections
 */
export const useIndustryHierarchy = (
  initialValues: (string | number | Record<string, any> | null | undefined)[] = [null, null, null]
) => {
  const [values, setValues] = useState(initialValues)
  const [selections, setSelections] = useState<HierarchicalSelection[]>([])

  const handleChange = useCallback((newSelections: HierarchicalSelection[]) => {
    const newValues = INDUSTRY_HIERARCHY.map((_, index) => {
      const selection = newSelections.find(s => s.level === index)
      return selection ? selection.value : null
    })
    
    setValues(newValues)
    setSelections(newSelections)
  }, [])

  const getIndustry = useCallback(() => {
    const sector = selections.find(s => s.level === 0)
    const category = selections.find(s => s.level === 1)
    const subcategory = selections.find(s => s.level === 2)
    
    return {
      sector: sector?.item || null,
      category: category?.item || null,
      subcategory: subcategory?.item || null,
      fullPath: selections.map(s => s.item.name).join(' › ')
    }
  }, [selections])

  return {
    values,
    selections,
    handleChange,
    getIndustry,
    isComplete: () => selections.length >= 1 && selections[0] // At least sector selected
  }
}

export default HierarchicalDropdown