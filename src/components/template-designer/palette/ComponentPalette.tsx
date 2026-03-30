import { useState } from 'react'
import { Search, Grid, List, Type, Image,  Calendar, Hash, Mail, Phone } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { cn } from '@/lib/utils'

export interface PaletteComponent {
  id: string
  name: string
  type: string
  category: string
  icon: React.ReactNode
  description?: string
  defaultSize: { width: number; height: number }
  defaultProps: Record<string, any>
  preview?: React.ReactNode
}

interface ComponentPaletteProps {
  components: PaletteComponent[]
  onComponentSelect?: (component: PaletteComponent) => void
  searchQuery: string
  onSearchChange: (query: string) => void
  selectedCategory: string
  onCategoryChange: (category: string) => void
  viewMode: 'grid' | 'list'
  onViewModeChange: (mode: 'grid' | 'list') => void
  className?: string
}

// Default component definitions
const DEFAULT_COMPONENTS: PaletteComponent[] = [
  // Form Components
  {
    id: 'text-input',
    name: 'Text Input',
    type: 'textInput',
    category: 'Forms',
    icon: <Type className="w-4 h-4" />,
    description: 'Single-line text input field',
    defaultSize: { width: 200, height: 40 },
    defaultProps: { placeholder: 'Enter text...', required: false }
  },
  {
    id: 'textarea',
    name: 'Text Area',
    type: 'textarea',
    category: 'Forms',
    icon: <Type className="w-4 h-4" />,
    description: 'Multi-line text input field',
    defaultSize: { width: 200, height: 100 },
    defaultProps: { placeholder: 'Enter text...', rows: 4 }
  },
  {
    id: 'select',
    name: 'Select Dropdown',
    type: 'select',
    category: 'Forms',
    icon: <List className="w-4 h-4" />,
    description: 'Dropdown selection field',
    defaultSize: { width: 200, height: 40 },
    defaultProps: { options: ['Option 1', 'Option 2', 'Option 3'] }
  },
  {
    id: 'checkbox',
    name: 'Checkbox',
    type: 'checkbox',
    category: 'Forms',
    icon: <Grid className="w-4 h-4" />,
    description: 'Checkbox input field',
    defaultSize: { width: 150, height: 30 },
    defaultProps: { label: 'Checkbox label', checked: false }
  },
  {
    id: 'radio-group',
    name: 'Radio Group',
    type: 'radioGroup',
    category: 'Forms',
    icon: <Grid className="w-4 h-4" />,
    description: 'Radio button group',
    defaultSize: { width: 200, height: 80 },
    defaultProps: { options: ['Option 1', 'Option 2'], value: '' }
  },
  {
    id: 'date-picker',
    name: 'Date Picker',
    type: 'datePicker',
    category: 'Forms',
    icon: <Calendar className="w-4 h-4" />,
    description: 'Date selection field',
    defaultSize: { width: 200, height: 40 },
    defaultProps: { placeholder: 'Select date...' }
  },
  {
    id: 'number-input',
    name: 'Number Input',
    type: 'numberInput',
    category: 'Forms',
    icon: <Hash className="w-4 h-4" />,
    description: 'Numeric input field',
    defaultSize: { width: 200, height: 40 },
    defaultProps: { placeholder: '0', min: 0, max: 100 }
  },
  {
    id: 'email-input',
    name: 'Email Input',
    type: 'emailInput',
    category: 'Forms',
    icon: <Mail className="w-4 h-4" />,
    description: 'Email input field with validation',
    defaultSize: { width: 200, height: 40 },
    defaultProps: { placeholder: 'Enter email...' }
  },
  {
    id: 'phone-input',
    name: 'Phone Input',
    type: 'phoneInput',
    category: 'Forms',
    icon: <Phone className="w-4 h-4" />,
    description: 'Phone number input field',
    defaultSize: { width: 200, height: 40 },
    defaultProps: { placeholder: 'Enter phone...' }
  },

  // Display Components
  {
    id: 'text-label',
    name: 'Text Label',
    type: 'textLabel',
    category: 'Display',
    icon: <Type className="w-4 h-4" />,
    description: 'Static text display',
    defaultSize: { width: 100, height: 30 },
    defaultProps: { text: 'Label', fontSize: 14, fontWeight: 'normal' }
  },
  {
    id: 'heading',
    name: 'Heading',
    type: 'heading',
    category: 'Display',
    icon: <Type className="w-4 h-4" />,
    description: 'Heading text',
    defaultSize: { width: 200, height: 40 },
    defaultProps: { text: 'Heading', level: 1 }
  },
  {
    id: 'image',
    name: 'Image',
    type: 'image',
    category: 'Display',
    icon: <Image className="w-4 h-4" />,
    description: 'Image display',
    defaultSize: { width: 200, height: 150 },
    defaultProps: { src: '', alt: 'Image' }
  },
  {
    id: 'divider',
    name: 'Divider',
    type: 'divider',
    category: 'Display',
    icon: <Grid className="w-4 h-4" />,
    description: 'Visual divider line',
    defaultSize: { width: 200, height: 2 },
    defaultProps: { color: '#e2e8f0', orientation: 'horizontal' }
  },

  // Layout Components
  {
    id: 'container',
    name: 'Container',
    type: 'container',
    category: 'Layout',
    icon: <Grid className="w-4 h-4" />,
    description: 'Container for other components',
    defaultSize: { width: 300, height: 200 },
    defaultProps: { padding: 16, backgroundColor: 'transparent' }
  },
  {
    id: 'section',
    name: 'Section',
    type: 'section',
    category: 'Layout',
    icon: <Grid className="w-4 h-4" />,
    description: 'Section with title',
    defaultSize: { width: 300, height: 150 },
    defaultProps: { title: 'Section Title', collapsible: false }
  },

  // Action Components
  {
    id: 'button',
    name: 'Button',
    type: 'button',
    category: 'Actions',
    icon: <Button className="w-4 h-4" />,
    description: 'Action button',
    defaultSize: { width: 120, height: 40 },
    defaultProps: { text: 'Button', variant: 'primary', size: 'medium' }
  }
]

/**
 * ComponentPalette Component
 * Draggable palette of components for template designer
 */
export function ComponentPalette({
  components = DEFAULT_COMPONENTS,
  onComponentSelect,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  viewMode,
  onViewModeChange,
  className
}: ComponentPaletteProps) {
  // Get unique categories
  const categories = ['All', ...Array.from(new Set(components.map(c => c.category)))]

  // Filter components
  const filteredComponents = components.filter(component => {
    const matchesSearch = component.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         component.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === 'All' || component.category === selectedCategory
    
    return matchesSearch && matchesCategory
  })

  const handleDragStart = (e: React.DragEvent, component: PaletteComponent) => {
    e.dataTransfer.setData('application/json', JSON.stringify({
      ...component,
      isFromPalette: true
    }))
    e.dataTransfer.effectAllowed = 'copy'
  }

  return (
    <Card className={cn('h-full flex flex-col', className)}>
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Components</CardTitle>
          <div className="flex items-center space-x-1">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onViewModeChange('grid')}
              className="h-8 w-8 p-0"
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onViewModeChange('list')}
              className="h-8 w-8 p-0"
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search components..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-1">
          {categories.map(category => (
            <Button
              key={category}
              variant={selectedCategory === category ? 'default' : 'outline'}
              size="sm"
              onClick={() => onCategoryChange(category)}
              className="h-7 text-xs"
            >
              {category}
            </Button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto">
        {filteredComponents.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <Grid className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No components found</p>
          </div>
        ) : (
          <div className={cn(
            viewMode === 'grid' 
              ? 'grid grid-cols-2 gap-2' 
              : 'space-y-2'
          )}>
            {filteredComponents.map(component => (
              <div
                key={component.id}
                draggable
                onDragStart={(e) => handleDragStart(e, component)}
                onClick={() => onComponentSelect?.(component)}
                className={cn(
                  'group cursor-pointer rounded-lg border border-gray-200 dark:border-gray-700',
                  'hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-sm transition-all',
                  'bg-white dark:bg-gray-800',
                  viewMode === 'grid' ? 'p-3' : 'p-2 flex items-center space-x-3'
                )}
              >
                {viewMode === 'grid' ? (
                  <div className="text-center space-y-2">
                    <div className="w-8 h-8 mx-auto rounded bg-gray-100 dark:bg-gray-700 flex items-center justify-center group-hover:bg-blue-100 dark:group-hover:bg-blue-900 text-gray-600 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {component.icon}
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {component.name}
                      </p>
                      {component.description && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                          {component.description}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="w-8 h-8 rounded bg-gray-100 dark:bg-gray-700 flex items-center justify-center group-hover:bg-blue-100 dark:group-hover:bg-blue-900 text-gray-600 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 flex-shrink-0">
                      {component.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {component.name}
                      </p>
                      {component.description && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                          {component.description}
                        </p>
                      )}
                    </div>
                    <div className="text-xs text-gray-400 dark:text-gray-500 flex-shrink-0">
                      {component.category}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

/**
 * Hook for managing component palette state
 */
export function useComponentPalette() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  const clearSearch = () => setSearchQuery('')
  const clearFilters = () => {
    setSearchQuery('')
    setSelectedCategory('All')
  }

  return {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    viewMode,
    setViewMode,
    clearSearch,
    clearFilters
  }
}

export default ComponentPalette