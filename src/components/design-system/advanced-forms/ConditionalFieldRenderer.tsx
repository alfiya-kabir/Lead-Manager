import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { useWatch } from 'react-hook-form'
import type { Control } from 'react-hook-form'
import { ComponentGuard } from '@/components/auth/RoleGuard'
import type { UserType } from '@/types/store-types'

export interface ConditionalRule {
  field: string
  operator: 'equals' | 'notEquals' | 'contains' | 'notContains' | 'greaterThan' | 'lessThan' | 'isEmpty' | 'isNotEmpty' | 'in' | 'notIn'
  value: any
  caseSensitive?: boolean
}

export interface ConditionalLogic {
  rules: ConditionalRule[]
  logic: 'AND' | 'OR'
}

export interface ConditionalFieldProps {
  children: ReactNode
  control: Control<any>
  conditions: ConditionalLogic
  fallback?: ReactNode
  requiredPermissions?: string[]
  allowedUserTypes?: UserType[]
  className?: string
}

/**
 * ConditionalFieldRenderer Component
 * Renders fields based on dynamic conditions and form state
 */
export function ConditionalFieldRenderer({
  children,
  control,
  conditions,
  fallback = null,
  requiredPermissions = [],
  allowedUserTypes = [],
  className
}: ConditionalFieldProps) {
  // Watch all fields mentioned in conditions
  const watchedFields = useMemo(() => {
    return conditions.rules.map(rule => rule.field)
  }, [conditions.rules])

  const watchedValues = useWatch({
    control,
    name: watchedFields
  })

  // Evaluate a single rule
  const evaluateRule = (rule: ConditionalRule, formValues: Record<string, any>): boolean => {
    const fieldValue = formValues[rule.field]
    const { operator, value, caseSensitive = false } = rule

    // Helper function for string comparison
    const compareStrings = (a: any, b: any, sensitive: boolean = false) => {
      if (typeof a !== 'string' || typeof b !== 'string') {
        return String(a) === String(b)
      }
      return sensitive 
        ? a === b 
        : a.toLowerCase() === b.toLowerCase()
    }

    switch (operator) {
      case 'equals':
        return caseSensitive 
          ? fieldValue === value 
          : compareStrings(fieldValue, value, false)

      case 'notEquals':
        return caseSensitive 
          ? fieldValue !== value 
          : !compareStrings(fieldValue, value, false)

      case 'contains':
        if (typeof fieldValue === 'string' && typeof value === 'string') {
          return caseSensitive
            ? fieldValue.includes(value)
            : fieldValue.toLowerCase().includes(value.toLowerCase())
        }
        if (Array.isArray(fieldValue)) {
          return fieldValue.some(item => 
            caseSensitive 
              ? item === value 
              : compareStrings(item, value, false)
          )
        }
        return false

      case 'notContains':
        if (typeof fieldValue === 'string' && typeof value === 'string') {
          return caseSensitive
            ? !fieldValue.includes(value)
            : !fieldValue.toLowerCase().includes(value.toLowerCase())
        }
        if (Array.isArray(fieldValue)) {
          return !fieldValue.some(item => 
            caseSensitive 
              ? item === value 
              : compareStrings(item, value, false)
          )
        }
        return true

      case 'greaterThan':
        return Number(fieldValue) > Number(value)

      case 'lessThan':
        return Number(fieldValue) < Number(value)

      case 'isEmpty':
        return fieldValue === undefined || 
               fieldValue === null || 
               fieldValue === '' || 
               (Array.isArray(fieldValue) && fieldValue.length === 0)

      case 'isNotEmpty':
        return fieldValue !== undefined && 
               fieldValue !== null && 
               fieldValue !== '' && 
               !(Array.isArray(fieldValue) && fieldValue.length === 0)

      case 'in':
        if (!Array.isArray(value)) return false
        return value.some(v => 
          caseSensitive 
            ? fieldValue === v 
            : compareStrings(fieldValue, v, false)
        )

      case 'notIn':
        if (!Array.isArray(value)) return true
        return !value.some(v => 
          caseSensitive 
            ? fieldValue === v 
            : compareStrings(fieldValue, v, false)
        )

      default:
        return false
    }
  }

  // Evaluate all conditions
  const shouldRender = useMemo(() => {
    // Create a map of watched values
    const formValues: Record<string, any> = {}
    watchedFields.forEach((field, index) => {
      formValues[field] = Array.isArray(watchedValues) ? watchedValues[index] : watchedValues
    })

    // Evaluate rules based on logic
    const results = conditions.rules.map(rule => evaluateRule(rule, formValues))

    return conditions.logic === 'AND' 
      ? results.every(result => result)
      : results.some(result => result)
  }, [watchedValues, watchedFields, conditions])

  // If conditions are not met, render fallback
  if (!shouldRender) {
    return <>{fallback}</>
  }

  // If conditions are met, check permissions and render children
  if (requiredPermissions.length > 0 || allowedUserTypes.length > 0) {
    return (
      <ComponentGuard
        requiredPermissions={requiredPermissions}
        allowedUserTypes={allowedUserTypes}
        fallback={fallback}
      >
        <div className={className}>{children}</div>
      </ComponentGuard>
    )
  }

  return <div className={className}>{children}</div>
}

/**
 * Simplified conditional field for common use cases
 */
interface SimpleConditionalFieldProps {
  children: ReactNode
  control: Control<any>
  when: string
  equals?: any
  notEquals?: any
  contains?: any
  isEmpty?: boolean
  fallback?: ReactNode
  className?: string
}

export function SimpleConditionalField({
  children,
  control,
  when,
  equals,
  notEquals,
  contains,
  isEmpty,
  fallback,
  className
}: SimpleConditionalFieldProps) {
  // Build conditions from simple props
  const conditions = useMemo((): ConditionalLogic => {
    const rules: ConditionalRule[] = []

    if (equals !== undefined) {
      rules.push({ field: when, operator: 'equals', value: equals })
    }

    if (notEquals !== undefined) {
      rules.push({ field: when, operator: 'notEquals', value: notEquals })
    }

    if (contains !== undefined) {
      rules.push({ field: when, operator: 'contains', value: contains })
    }

    if (isEmpty !== undefined) {
      rules.push({ 
        field: when, 
        operator: isEmpty ? 'isEmpty' : 'isNotEmpty', 
        value: null 
      })
    }

    return {
      rules,
      logic: 'AND'
    }
  }, [when, equals, notEquals, contains, isEmpty])

  return (
    <ConditionalFieldRenderer
      control={control}
      conditions={conditions}
      fallback={fallback}
      className={className}
    >
      {children}
    </ConditionalFieldRenderer>
  )
}

/**
 * Hook for programmatic condition evaluation
 */
export function useConditionalLogic(control: Control<any>, conditions: ConditionalLogic) {
  const watchedFields = useMemo(() => {
    return conditions.rules.map(rule => rule.field)
  }, [conditions.rules])

  const watchedValues = useWatch({
    control,
    name: watchedFields
  })

  return useMemo(() => {
    const formValues: Record<string, any> = {}
    watchedFields.forEach((field, index) => {
      formValues[field] = Array.isArray(watchedValues) ? watchedValues[index] : watchedValues
    })

    // This would use the same evaluateRule logic as above
    // Simplified for now
    return true
  }, [watchedValues, watchedFields, conditions])
}

export default ConditionalFieldRenderer