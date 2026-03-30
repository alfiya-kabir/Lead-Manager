import { useState, useCallback } from 'react'
import { Settings, Eye, EyeOff, Lock, Unlock, Trash2, Copy, Layers } from 'lucide-react'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Checkbox } from '@/components/ui/Checkbox'
import { cn } from '@/lib/utils'
import type { CanvasItem } from '../canvas/DragCanvas'

export interface PropertyField {
  key: string
  label: string
  type: 'text' | 'number' | 'select' | 'checkbox' | 'color' | 'textarea' | 'range'
  options?: string[] | { value: string; label: string }[]
  min?: number
  max?: number
  step?: number
  placeholder?: string
  description?: string
  conditional?: {
    field: string
    value: any
    operator?: 'equals' | 'notEquals' | 'contains'
  }
}

export interface PropertyGroup {
  id: string
  title: string
  fields: PropertyField[]
  collapsible?: boolean
  defaultCollapsed?: boolean
}

interface PropertyPanelProps {
  selectedItem: CanvasItem | null
  onItemUpdate: (updates: Partial<CanvasItem>) => void
  onItemDelete?: () => void
  onItemDuplicate?: () => void
  propertySchema?: Record<string, PropertyGroup[]>
  className?: string
}

// Default property schemas for different component types
const DEFAULT_PROPERTY_SCHEMA: Record<string, PropertyGroup[]> = {
  textInput: [
    {
      id: 'general',
      title: 'General',
      fields: [
        { key: 'placeholder', label: 'Placeholder', type: 'text', placeholder: 'Enter placeholder...' },
        { key: 'required', label: 'Required', type: 'checkbox' },
        { key: 'disabled', label: 'Disabled', type: 'checkbox' },
        { key: 'maxLength', label: 'Max Length', type: 'number', min: 0 }
      ]
    },
    {
      id: 'validation',
      title: 'Validation',
      collapsible: true,
      fields: [
        { key: 'pattern', label: 'Pattern (Regex)', type: 'text' },
        { key: 'minLength', label: 'Min Length', type: 'number', min: 0 },
        { key: 'errorMessage', label: 'Error Message', type: 'text' }
      ]
    }
  ],
  button: [
    {
      id: 'general',
      title: 'General',
      fields: [
        { key: 'text', label: 'Button Text', type: 'text', placeholder: 'Button' },
        { 
          key: 'variant', 
          label: 'Variant', 
          type: 'select',
          options: ['primary', 'secondary', 'outline', 'ghost', 'destructive']
        },
        {
          key: 'size',
          label: 'Size',
          type: 'select',
          options: ['small', 'medium', 'large']
        },
        { key: 'disabled', label: 'Disabled', type: 'checkbox' }
      ]
    },
    {
      id: 'behavior',
      title: 'Behavior',
      collapsible: true,
      fields: [
        {
          key: 'action',
          label: 'Action',
          type: 'select',
          options: ['submit', 'reset', 'custom']
        },
        { key: 'actionUrl', label: 'Action URL', type: 'text', conditional: { field: 'action', value: 'custom' } }
      ]
    }
  ],
  container: [
    {
      id: 'layout',
      title: 'Layout',
      fields: [
        { key: 'padding', label: 'Padding', type: 'number', min: 0, max: 100 },
        { key: 'backgroundColor', label: 'Background Color', type: 'color' },
        {
          key: 'borderStyle',
          label: 'Border Style',
          type: 'select',
          options: ['none', 'solid', 'dashed', 'dotted']
        },
        { key: 'borderWidth', label: 'Border Width', type: 'number', min: 0, max: 10 },
        { key: 'borderColor', label: 'Border Color', type: 'color' }
      ]
    }
  ]
}

/**
 * PropertyPanel Component
 * Configuration panel for selected canvas items
 */
export function PropertyPanel({
  selectedItem,
  onItemUpdate,
  onItemDelete,
  onItemDuplicate,
  propertySchema = DEFAULT_PROPERTY_SCHEMA,
  className
}: PropertyPanelProps) {
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set())

  const toggleGroup = useCallback((groupId: string) => {
    setCollapsedGroups(prev => {
      const next = new Set(prev)
      if (next.has(groupId)) {
        next.delete(groupId)
      } else {
        next.add(groupId)
      }
      return next
    })
  }, [])

  const handlePropertyChange = useCallback((key: string, value: any) => {
    if (!selectedItem) return
    
    const updatedProps = { ...selectedItem.props, [key]: value }
    onItemUpdate({ props: updatedProps })
  }, [selectedItem, onItemUpdate])

  const handlePositionChange = useCallback((axis: 'x' | 'y', value: number) => {
    if (!selectedItem) return
    
    const updatedPosition = { ...selectedItem.position, [axis]: value }
    onItemUpdate({ position: updatedPosition })
  }, [selectedItem, onItemUpdate])

  const handleSizeChange = useCallback((dimension: 'width' | 'height', value: number) => {
    if (!selectedItem) return
    
    const updatedSize = { ...selectedItem.size, [dimension]: Math.max(10, value) }
    onItemUpdate({ size: updatedSize })
  }, [selectedItem, onItemUpdate])

  const handleLockToggle = useCallback(() => {
    if (!selectedItem) return
    onItemUpdate({ locked: !selectedItem.locked })
  }, [selectedItem, onItemUpdate])

  const handleVisibilityToggle = useCallback(() => {
    if (!selectedItem) return
    onItemUpdate({ hidden: !selectedItem.hidden })
  }, [selectedItem, onItemUpdate])

  const renderField = useCallback((field: PropertyField, value: any) => {
    // Check conditional rendering
    if (field.conditional && selectedItem) {
      const conditionValue = selectedItem.props[field.conditional.field]
      const operator = field.conditional.operator || 'equals'
      
      let shouldShow = false
      switch (operator) {
        case 'equals':
          shouldShow = conditionValue === field.conditional.value
          break
        case 'notEquals':
          shouldShow = conditionValue !== field.conditional.value
          break
        case 'contains':
          shouldShow = String(conditionValue).includes(field.conditional.value)
          break
      }
      
      if (!shouldShow) return null
    }

    const fieldId = `field-${field.key}`

    switch (field.type) {
      case 'text':
      case 'textarea':
        return (
          <div key={field.key} className="space-y-2">
            <label htmlFor={fieldId} className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {field.label}
            </label>
            {field.type === 'textarea' ? (
              <textarea
                id={fieldId}
                value={value || ''}
                onChange={(e) => handlePropertyChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-white dark:bg-gray-800 resize-none h-20"
              />
            ) : (
              <Input
                id={fieldId}
                value={value || ''}
                onChange={(e) => handlePropertyChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                className="text-sm"
              />
            )}
            {field.description && (
              <p className="text-xs text-gray-500 dark:text-gray-400">{field.description}</p>
            )}
          </div>
        )

      case 'number':
      case 'range':
        return (
          <div key={field.key} className="space-y-2">
            <label htmlFor={fieldId} className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {field.label}
            </label>
            <Input
              id={fieldId}
              type={field.type === 'range' ? 'range' : 'number'}
              value={value || (field.min || 0)}
              onChange={(e) => handlePropertyChange(field.key, Number(e.target.value))}
              min={field.min}
              max={field.max}
              step={field.step}
              className="text-sm"
            />
            {field.type === 'range' && (
              <div className="flex justify-between text-xs text-gray-500">
                <span>{field.min || 0}</span>
                <span>{value || field.min || 0}</span>
                <span>{field.max || 100}</span>
              </div>
            )}
          </div>
        )

      case 'select':
        return (
          <div key={field.key} className="space-y-2">
            <label htmlFor={fieldId} className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {field.label}
            </label>
            <Select
              value={value || ''}
              onValueChange={(newValue) => handlePropertyChange(field.key, newValue)}
            >
              <SelectTrigger className="text-sm">
                <SelectValue placeholder="Select option..." />
              </SelectTrigger>
              <SelectContent>
                {field.options?.map(option => {
                  const optionValue = typeof option === 'string' ? option : option.value
                  const optionLabel = typeof option === 'string' ? option : option.label
                  
                  return (
                    <SelectItem key={optionValue} value={optionValue}>
                      {optionLabel}
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>
        )

      case 'checkbox':
        return (
          <div key={field.key} className="flex items-center space-x-2">
            <Checkbox
              id={fieldId}
              checked={Boolean(value)}
              onCheckedChange={(checked) => handlePropertyChange(field.key, checked)}
            />
            <label htmlFor={fieldId} className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {field.label}
            </label>
          </div>
        )

      case 'color':
        return (
          <div key={field.key} className="space-y-2">
            <label htmlFor={fieldId} className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {field.label}
            </label>
            <div className="flex space-x-2">
              <input
                id={fieldId}
                type="color"
                value={value || '#000000'}
                onChange={(e) => handlePropertyChange(field.key, e.target.value)}
                className="w-10 h-8 rounded border border-gray-300 dark:border-gray-600"
              />
              <Input
                value={value || '#000000'}
                onChange={(e) => handlePropertyChange(field.key, e.target.value)}
                placeholder="#000000"
                className="flex-1 text-sm"
              />
            </div>
          </div>
        )

      default:
        return null
    }
  }, [selectedItem, handlePropertyChange])

  if (!selectedItem) {
    return (
      <Card className={cn('h-full', className)}>
        <CardContent className="flex items-center justify-center h-full text-center">
          <div className="space-y-2">
            <Settings className="w-8 h-8 mx-auto text-gray-400" />
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Select an item to edit its properties
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const schema = propertySchema[selectedItem.type] || []

  return (
    <Card className={cn('h-full flex flex-col', className)}>
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center space-x-2">
            <Settings className="w-5 h-5" />
            <span>Properties</span>
          </CardTitle>
          
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleVisibilityToggle}
              className="h-8 w-8 p-0"
            >
              {selectedItem.hidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLockToggle}
              className="h-8 w-8 p-0"
            >
              {selectedItem.locked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            </Button>
            
            {onItemDuplicate && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onItemDuplicate}
                className="h-8 w-8 p-0"
              >
                <Copy className="w-4 h-4" />
              </Button>
            )}
            
            {onItemDelete && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onItemDelete}
                className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        <div className="text-sm text-gray-600 dark:text-gray-400">
          {selectedItem.type} • ID: {selectedItem.id.slice(0, 8)}
        </div>
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto space-y-6">
        {/* Position & Size */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center space-x-2">
            <Layers className="w-4 h-4" />
            <span>Transform</span>
          </h3>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-700 dark:text-gray-300">X</label>
              <Input
                type="number"
                value={selectedItem.position.x}
                onChange={(e) => handlePositionChange('x', Number(e.target.value))}
                className="text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-700 dark:text-gray-300">Y</label>
              <Input
                type="number"
                value={selectedItem.position.y}
                onChange={(e) => handlePositionChange('y', Number(e.target.value))}
                className="text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-700 dark:text-gray-300">Width</label>
              <Input
                type="number"
                value={selectedItem.size.width}
                onChange={(e) => handleSizeChange('width', Number(e.target.value))}
                className="text-sm"
                min={10}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-700 dark:text-gray-300">Height</label>
              <Input
                type="number"
                value={selectedItem.size.height}
                onChange={(e) => handleSizeChange('height', Number(e.target.value))}
                className="text-sm"
                min={10}
              />
            </div>
          </div>
        </div>

        {/* Component-specific properties */}
        {schema.map(group => {
          const isCollapsed = collapsedGroups.has(group.id)
          
          return (
            <div key={group.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {group.title}
                </h3>
                {group.collapsible && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleGroup(group.id)}
                    className="h-6 w-6 p-0"
                  >
                    {isCollapsed ? '+' : '−'}
                  </Button>
                )}
              </div>
              
              {(!group.collapsible || !isCollapsed) && (
                <div className="space-y-4">
                  {group.fields.map(field => 
                    renderField(field, selectedItem.props[field.key])
                  )}
                </div>
              )}
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}

export default PropertyPanel