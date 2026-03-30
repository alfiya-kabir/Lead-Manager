import { useMemo, useState, useCallback, useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { ChevronUp, ChevronDown, Filter } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { cn } from '@/lib/utils'

export interface GridColumn<T = any> {
  id: string
  header: string | React.ReactNode
  accessorKey?: keyof T
  cell?: (props: { value: any; row: T; column: GridColumn<T>; index: number }) => React.ReactNode
  width?: number
  minWidth?: number
  maxWidth?: number
  sortable?: boolean
  filterable?: boolean
  resizable?: boolean
  pinned?: 'left' | 'right'
  hidden?: boolean
  type?: 'text' | 'number' | 'date' | 'boolean' | 'custom'
}

export interface GridRow<T = any> {
  id: string
  original: T
  selected?: boolean
}

interface VirtualizedDataGridProps<T = any> {
  data: T[]
  columns: GridColumn<T>[]
  rowHeight?: number
  height?: number
  width?: number
  enableSelection?: boolean
  enableMultiSelection?: boolean
  enableSorting?: boolean
  enableFiltering?: boolean
  enableColumnResizing?: boolean
  enableColumnReordering?: boolean
  selectedRows?: Set<string>
  onSelectionChange?: (selectedRows: Set<string>) => void
  onSort?: (columnId: string, direction: 'asc' | 'desc') => void
  onFilter?: (filters: Record<string, any>) => void
  className?: string
  headerClassName?: string
  rowClassName?: string | ((row: T, index: number) => string)
  cellClassName?: string | ((value: any, row: T, column: GridColumn<T>) => string)
  emptyState?: React.ReactNode
  loading?: boolean
  loadingState?: React.ReactNode
}

/**
 * VirtualizedDataGrid Component
 * High-performance data grid with virtualization for large datasets
 */
export function VirtualizedDataGrid<T = any>({
  data,
  columns,
  rowHeight = 48,
  height = 600,
  width,
  enableSelection = false,
  enableMultiSelection = true,
  enableSorting = true,
  enableFiltering = true,
  selectedRows = new Set(),
  onSelectionChange,
  onSort,
  onFilter,
  className,
  headerClassName,
  rowClassName,
  cellClassName,
  emptyState,
  loading = false,
  loadingState
}: VirtualizedDataGridProps<T>) {
  const [sortConfig, setSortConfig] = useState<{
    columnId: string
    direction: 'asc' | 'desc'
  } | null>(null)
  
  const [filters, setFilters] = useState<Record<string, any>>({})
  const [columnWidths] = useState<Record<string, number>>({})
  const [showFilters, setShowFilters] = useState(false)

  const parentRef = useRef<HTMLDivElement>(null)

  // Process data with sorting and filtering
  const processedData = useMemo(() => {
    let result = [...data]

    // Apply filters
    if (Object.keys(filters).length > 0) {
      result = result.filter(row => {
        return Object.entries(filters).every(([columnId, filterValue]) => {
          if (!filterValue) return true
          
          const column = columns.find(col => col.id === columnId)
          if (!column || !column.accessorKey) return true

          const cellValue = row[column.accessorKey as keyof T]
          
          if (typeof filterValue === 'string') {
            return String(cellValue).toLowerCase().includes(filterValue.toLowerCase())
          }
          
          return cellValue === filterValue
        })
      })
    }

    // Apply sorting
    if (sortConfig) {
      const { columnId, direction } = sortConfig
      const column = columns.find(col => col.id === columnId)
      
      if (column && column.accessorKey) {
        result.sort((a, b) => {
          const aValue = a[column.accessorKey as keyof T]
          const bValue = b[column.accessorKey as keyof T]
          
          let comparison = 0
          
          if (aValue < bValue) comparison = -1
          else if (aValue > bValue) comparison = 1
          
          return direction === 'desc' ? -comparison : comparison
        })
      }
    }

    return result
  }, [data, filters, sortConfig, columns])

  // Create grid rows
  const rows = useMemo(() => {
    return processedData.map((item, index) => ({
      id: String(index),
      original: item,
      selected: selectedRows.has(String(index))
    }))
  }, [processedData, selectedRows])

  // Virtualization
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowHeight,
    overscan: 10,
  })

  // Calculate column widths
  const calculatedColumns = useMemo(() => {
    return columns.map(column => ({
      ...column,
      width: columnWidths[column.id] || column.width || 150
    }))
  }, [columns, columnWidths])

  // Handle sorting
  const handleSort = useCallback((columnId: string) => {
    if (!enableSorting) return

    const newDirection = 
      sortConfig?.columnId === columnId && sortConfig.direction === 'asc'
        ? 'desc'
        : 'asc'

    setSortConfig({ columnId, direction: newDirection })
    onSort?.(columnId, newDirection)
  }, [sortConfig, enableSorting, onSort])

  // Handle filtering
  const handleFilter = useCallback((columnId: string, value: any) => {
    const newFilters = { ...filters, [columnId]: value }
    if (!value) {
      delete newFilters[columnId]
    }
    
    setFilters(newFilters)
    onFilter?.(newFilters)
  }, [filters, onFilter])

  // Handle selection
  const handleRowSelection = useCallback((rowId: string, selected: boolean) => {
    if (!enableSelection) return

    const newSelection = new Set(selectedRows)
    
    if (selected) {
      newSelection.add(rowId)
    } else {
      newSelection.delete(rowId)
    }
    
    onSelectionChange?.(newSelection)
  }, [selectedRows, enableSelection, onSelectionChange])

  const handleSelectAll = useCallback((selected: boolean) => {
    if (!enableSelection || !enableMultiSelection) return

    const newSelection = selected 
      ? new Set(rows.map(row => row.id))
      : new Set<string>()
    
    onSelectionChange?.(newSelection)
  }, [rows, enableSelection, enableMultiSelection, onSelectionChange])

  // Render cell content
  const renderCell = useCallback((
    column: GridColumn<T>,
    row: GridRow<T>,
    index: number
  ) => {
    if (column.cell) {
      const value = column.accessorKey ? row.original[column.accessorKey] : undefined
      return column.cell({ value, row: row.original, column, index })
    }

    if (column.accessorKey) {
      const value = row.original[column.accessorKey]
      return String(value || '')
    }

    return null
  }, [])

  if (loading && loadingState) {
    return <div className={className}>{loadingState}</div>
  }

  if (rows.length === 0 && emptyState) {
    return <div className={className}>{emptyState}</div>
  }

  const allSelected = rows.length > 0 && selectedRows.size === rows.length
  const _someSelected = selectedRows.size > 0 && selectedRows.size < rows.length

  return (
    <div className={cn('border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden', className)}>
      {/* Filter Bar */}
      {enableFiltering && showFilters && (
        <div className="p-4 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {columns.filter(col => col.filterable !== false).map(column => (
              <div key={column.id} className="space-y-1">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {typeof column.header === 'string' ? column.header : column.id}
                </label>
                <Input
                  placeholder={`Filter ${column.id}...`}
                  value={filters[column.id] || ''}
                  onChange={(e) => handleFilter(column.id, e.target.value)}
                  className="h-8"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Header */}
      <div className={cn(
        'sticky top-0 z-10 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700',
        headerClassName
      )}>
        <div className="flex" style={{ width: width || '100%' }}>
          {/* Selection Column */}
          {enableSelection && (
            <div className="flex items-center justify-center w-12 px-2 py-3">
              {enableMultiSelection && (
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={handleSelectAll}
                />
              )}
            </div>
          )}

          {/* Data Columns */}
          {calculatedColumns.filter(col => !col.hidden).map((column) => (
            <div
              key={column.id}
              className="flex items-center px-4 py-3 text-left text-sm font-medium text-gray-900 dark:text-gray-100 border-r border-gray-200 dark:border-gray-700 last:border-r-0"
              style={{ width: column.width, minWidth: column.minWidth, maxWidth: column.maxWidth }}
            >
              <div className="flex items-center space-x-2 flex-1">
                {typeof column.header === 'string' ? (
                  <span>{column.header}</span>
                ) : (
                  column.header
                )}

                {enableSorting && column.sortable !== false && (
                  <button
                    onClick={() => handleSort(column.id)}
                    className="flex items-center hover:bg-gray-100 dark:hover:bg-gray-700 p-1 rounded"
                  >
                    {sortConfig?.columnId === column.id ? (
                      sortConfig.direction === 'asc' ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )
                    ) : (
                      <div className="w-4 h-4 opacity-0 group-hover:opacity-100">
                        <ChevronUp className="w-4 h-4" />
                      </div>
                    )}
                  </button>
                )}
              </div>

              {enableFiltering && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className="h-6 w-6 p-0"
                >
                  <Filter className="w-3 h-3" />
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Virtual Body */}
      <div
        ref={parentRef}
        className="overflow-auto"
        style={{ height }}
      >
        <div
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
            width: '100%',
            position: 'relative',
          }}
        >
          {rowVirtualizer.getVirtualItems().map((virtualItem) => {
            const row = rows[virtualItem.index]
            const rowClassNames = typeof rowClassName === 'function' 
              ? rowClassName(row.original, virtualItem.index)
              : rowClassName

            return (
              <div
                key={virtualItem.key}
                data-index={virtualItem.index}
                ref={rowVirtualizer.measureElement}
                className={cn(
                  'absolute top-0 left-0 w-full border-b border-gray-200 dark:border-gray-700 last:border-b-0',
                  'hover:bg-gray-50 dark:hover:bg-gray-800/50',
                  row.selected && 'bg-blue-50 dark:bg-blue-900/20',
                  rowClassNames
                )}
                style={{
                  transform: `translateY(${virtualItem.start}px)`,
                }}
              >
                <div className="flex items-center h-full">
                  {/* Selection Column */}
                  {enableSelection && (
                    <div className="flex items-center justify-center w-12 px-2">
                      <Checkbox
                        checked={row.selected}
                        onCheckedChange={(checked) => 
                          handleRowSelection(row.id, Boolean(checked))
                        }
                      />
                    </div>
                  )}

                  {/* Data Columns */}
                  {calculatedColumns.filter(col => !col.hidden).map((column) => {
                    const cellClassNames = typeof cellClassName === 'function'
                      ? cellClassName(
                          column.accessorKey ? row.original[column.accessorKey] : undefined,
                          row.original,
                          column
                        )
                      : cellClassName

                    return (
                      <div
                        key={column.id}
                        className={cn(
                          'px-4 py-3 text-sm text-gray-900 dark:text-gray-100 border-r border-gray-200 dark:border-gray-700 last:border-r-0 truncate',
                          cellClassNames
                        )}
                        style={{ 
                          width: column.width, 
                          minWidth: column.minWidth, 
                          maxWidth: column.maxWidth 
                        }}
                      >
                        {renderCell(column, row, virtualItem.index)}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300">
        <div className="flex items-center justify-between">
          <span>
            {selectedRows.size > 0 && `${selectedRows.size} selected • `}
            {rows.length} {rows.length === 1 ? 'row' : 'rows'}
          </span>
          
          {enableFiltering && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2"
            >
              <Filter className="w-4 h-4" />
              <span>{showFilters ? 'Hide Filters' : 'Show Filters'}</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

export default VirtualizedDataGrid