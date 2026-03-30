import React from 'react'
import { Controller, type Control } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Input, Textarea, SimpleSelect } from '@/components/ui'
import { ValidationMessage } from './ValidationMessage'
import ReferenceDataDropdown from './ReferenceDataDropdown'
import HierarchicalDropdown, { GEOGRAPHIC_HIERARCHY, INDUSTRY_HIERARCHY } from './HierarchicalDropdown'
import type { FormField } from '@/types'
import type { LeadFormData } from './validation'

interface FormFieldRendererProps {
  field: FormField
  control: any
  name: keyof LeadFormData | string
  error?: any
  disabled?: boolean
  options?: { value: string | undefined; label: string }[]
  // Reference data configuration
  referenceDataConfig?: {
    categoryKey?: string
    hierarchical?: boolean
    hierarchyType?: 'geographic' | 'industry' | 'custom'
    levels?: Array<{
      categoryKey: string
      label: string
      placeholder: string
      required?: boolean
    }>
  }
}

export const FormFieldRenderer: React.FC<FormFieldRendererProps> = ({
  field,
  control,
  name,
  error,
  disabled = false,
  options = [],
  referenceDataConfig
}) => {
  const { t } = useTranslation()

  const fieldLabel = field.label.includes('.') ? t(field.label) : field.label
  const fieldPlaceholder = field.placeholder?.includes('.') 
    ? t(field.placeholder) 
    : field.placeholder

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: formField }) => {
        const stringValue = String(formField.value || '')
        
        switch (field.type) {
          case 'text':
          case 'email':
          case 'phone':
            return (
              <Input
                type={field.type}
                label={fieldLabel}
                placeholder={fieldPlaceholder}
                error={error}
                required={field.required}
                disabled={disabled}
                maxLength={field.validation?.maxLength}
                value={stringValue}
                onChange={(e) => formField.onChange(e.target.value)}
              />
            )

          case 'textarea':
            return (
              <Textarea
                label={fieldLabel}
                placeholder={fieldPlaceholder}
                error={error}
                required={field.required}
                disabled={disabled}
                maxLength={field.validation?.maxLength}
                showCharCount={!!field.validation?.maxLength}
                value={stringValue}
                onChange={(e) => formField.onChange(e.target.value)}
              />
            )

          case 'select':
            return (
              <SimpleSelect
                options={options}
                value={stringValue}
                onValueChange={formField.onChange}
                label={fieldLabel}
                placeholder={fieldPlaceholder || t('common.selectOption')}
                error={error}
                required={field.required}
                disabled={disabled}
              />
            )

          case 'number':
            return (
              <Input
                type="number"
                label={fieldLabel}
                placeholder={fieldPlaceholder}
                error={error}
                required={field.required}
                disabled={disabled}
                min={field.validation?.min}
                max={field.validation?.max}
                value={stringValue}
                onChange={(e) => {
                  const value = e.target.value
                  formField.onChange(value ? Number(value) : undefined)
                }}
              />
            )

          case 'checkbox':
            return (
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id={`checkbox-${name}`}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    disabled={disabled}
                    checked={Boolean(formField.value)}
                    onChange={(e) => formField.onChange(e.target.checked)}
                  />
                  <label
                    htmlFor={`checkbox-${name}`}
                    className="text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    {fieldLabel}
                    {field.required && <span className="text-red-500 ml-1">*</span>}
                  </label>
                </div>
                {error && <ValidationMessage error={error} />}
              </div>
            )

          case 'radio':
            return (
              <div className="space-y-3">
                <legend className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {fieldLabel}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </legend>
                <div className="space-y-2">
                  {options.map((option) => (
                    <div key={option.value} className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id={`radio-${name}-${option.value}`}
                        value={option.value}
                        checked={formField.value === option.value}
                        onChange={(e) => formField.onChange(e.target.value)}
                        disabled={disabled}
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                      />
                      <label
                        htmlFor={`radio-${name}-${option.value}`}
                        className="text-sm text-gray-700 dark:text-gray-300"
                      >
                        {option.label.includes('.') ? t(option.label) : option.label}
                      </label>
                    </div>
                  ))}
                </div>
                {error && <ValidationMessage error={error} />}
              </div>
            )

          case 'multiselect':
            // For now, render as textarea with comma-separated values
            // Can be enhanced with proper multiselect component later
            return (
              <Textarea
                label={fieldLabel}
                placeholder={fieldPlaceholder || t('common.enterCommaSeparated')}
                error={error}
                required={field.required}
                disabled={disabled}
                size="sm"
                helperText={t('common.commaSeparatedValues')}
                value={stringValue}
                onChange={(e) => formField.onChange(e.target.value)}
              />
            )

          case 'date':
            return (
              <Input
                type="date"
                label={fieldLabel}
                placeholder={fieldPlaceholder}
                error={error}
                required={field.required}
                disabled={disabled}
                value={stringValue}
                onChange={(e) => formField.onChange(e.target.value)}
              />
            )

          case 'reference_dropdown':
            if (!referenceDataConfig?.categoryKey) {
              return (
                <div className="p-3 border border-red-300 bg-red-50 rounded text-red-700">
                  Configuration error: Missing categoryKey for reference dropdown
                </div>
              )
            }
            return (
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {fieldLabel}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </label>
                <ReferenceDataDropdown
                  categoryKey={referenceDataConfig.categoryKey}
                  value={formField.value}
                  onChange={(value, item) => {
                    formField.onChange(value)
                    // Store additional item metadata if needed
                    if (item && typeof value === 'object') {
                      formField.onChange({
                        id: value,
                        name: item.name,
                        itemKey: item.itemKey
                      })
                    }
                  }}
                  placeholder={fieldPlaceholder || `Select ${fieldLabel.toLowerCase()}...`}
                  disabled={disabled}
                  required={field.required}
                  error={error}
                  searchable={true}
                  clearable={!field.required}
                />
              </div>
            )

          case 'reference_multiselect':
            if (!referenceDataConfig?.categoryKey) {
              return (
                <div className="p-3 border border-red-300 bg-red-50 rounded text-red-700">
                  Configuration error: Missing categoryKey for reference multiselect
                </div>
              )
            }
            // For now, implement as multiple single selects or comma-separated
            // This can be enhanced with a proper multiselect component later
            return (
              <Textarea
                label={fieldLabel}
                placeholder={fieldPlaceholder || t('common.enterCommaSeparated')}
                error={error}
                required={field.required}
                disabled={disabled}
                size="sm"
                helperText={`Select multiple ${fieldLabel.toLowerCase()} (comma-separated)`}
                value={stringValue}
                onChange={(e) => formField.onChange(e.target.value)}
              />
            )

          case 'hierarchical_dropdown':
            if (!referenceDataConfig?.hierarchical) {
              console.warn('Hierarchical dropdown field missing hierarchical configuration')
              return (
                <div className="p-3 border border-red-300 bg-red-50 rounded text-red-700">
                  Configuration error: Missing hierarchical configuration
                </div>
              )
            }

            // Determine hierarchy levels
            let hierarchyLevels = referenceDataConfig.levels || []
            if (referenceDataConfig.hierarchyType === 'geographic') {
              hierarchyLevels = GEOGRAPHIC_HIERARCHY
            } else if (referenceDataConfig.hierarchyType === 'industry') {
              hierarchyLevels = INDUSTRY_HIERARCHY
            }

            if (hierarchyLevels.length === 0) {
              return (
                <div className="p-3 border border-red-300 bg-red-50 rounded text-red-700">
                  Configuration error: No hierarchy levels defined
                </div>
              )
            }

            return (
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {fieldLabel}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </label>
                <HierarchicalDropdown
                  levels={hierarchyLevels}
                  values={Array.isArray(formField.value) ? formField.value : [formField.value]}
                  onChange={(selections) => {
                    // Store the hierarchical selections
                    const values = selections.map(s => s.value)
                    const items = selections.map(s => s.item)
                    
                    // For single field, store the most specific selection
                    if (selections.length > 0) {
                      const lastSelection = selections[selections.length - 1]
                      formField.onChange({
                        hierarchical: true,
                        selections: values,
                        items: items,
                        primary: lastSelection.value,
                        primaryItem: lastSelection.item,
                        path: lastSelection.path
                      })
                    } else {
                      formField.onChange(null)
                    }
                  }}
                  required={field.required}
                  disabled={disabled}
                  showPath={true}
                  clearDependentLevels={true}
                  layout="vertical"
                />
                {error && <ValidationMessage error={error} />}
              </div>
            )

          default:
            console.warn(`Unsupported field type: ${field.type}`)
            return (
              <Input
                type="text"
                label={fieldLabel}
                placeholder={fieldPlaceholder}
                error={error}
                required={field.required}
                disabled={disabled}
                value={stringValue}
                onChange={(e) => formField.onChange(e.target.value)}
              />
            )
        }
      }}
    />
  )
}

// Custom field renderer for dynamic custom fields
interface CustomFieldRendererProps {
  fieldKey: string
  fieldValue: string
  onKeyChange: (oldKey: string, newKey: string) => void
  onValueChange: (key: string, value: string) => void
  onRemove: (key: string) => void
  error?: { key?: string; value?: string }
  disabled?: boolean
}

export const CustomFieldRenderer: React.FC<CustomFieldRendererProps> = ({
  fieldKey,
  fieldValue,
  onKeyChange,
  onValueChange,
  onRemove,
  error,
  disabled = false
}) => {
  const { t } = useTranslation()

  return (
    <div className="flex space-x-2 items-start">
      <div className="flex-1">
        <Input
          value={fieldKey}
          onChange={(e) => onKeyChange(fieldKey, e.target.value)}
          placeholder={t('leads.form.customFieldKey')}
          error={error?.key}
          disabled={disabled}
        />
      </div>
      <div className="flex-1">
        <Input
          value={fieldValue}
          onChange={(e) => onValueChange(fieldKey, e.target.value)}
          placeholder={t('leads.form.customFieldValue')}
          error={error?.value}
          disabled={disabled}
        />
      </div>
      <button
        type="button"
        onClick={() => onRemove(fieldKey)}
        disabled={disabled}
        className="mt-2 p-2 text-red-600 hover:text-red-700 disabled:opacity-50"
        aria-label={t('common.remove')}
      >
        ✕
      </button>
    </div>
  )
}