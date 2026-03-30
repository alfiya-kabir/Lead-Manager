import { useMemo, useState, useCallback } from 'react'
import { ChevronRight, ChevronDown, BarChart3, Download, Settings } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/Card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { cn } from '@/lib/utils'

export interface PivotTableField {
  id: string
  label: string
  type: 'text' | 'number' | 'date' | 'boolean'
  accessor: string
}

export interface PivotTableConfig {
  rows: string[] // Field IDs for row grouping
  columns: string[] // Field IDs for column grouping
  values: {
    field: string // Field ID for values
    aggregation: 'sum' | 'avg' | 'count' | 'min' | 'max' | 'first' | 'last'
  }[]
  showTotals?: boolean
  showSubtotals?: boolean
  expandAll?: boolean
}

interface PivotTableProps<T = any> {
  data: T[]
  fields: PivotTableField[]
  config: PivotTableConfig
  onConfigChange?: (config: PivotTableConfig) => void
  showConfiguration?: boolean
  className?: string
  loading?: boolean
}

interface PivotCell {
  rowPath: string[]
  columnPath: string[]
  value: any
  count: number
  isTotal?: boolean
  isSubtotal?: boolean
}

interface PivotNode {
  key: string
  label: string
  children?: Record<string, PivotNode>
  level: number
  isExpanded: boolean
  data: any[]
}

/**
 * PivotTable Component
 * Configurable pivot table with aggregation and grouping capabilities
 */
export function PivotTable<T = any>({
  data,
  fields,
  config,
  onConfigChange,
  showConfiguration = true,
  className,
  loading = false
}: PivotTableProps<T>) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())
  const [expandedColumns, setExpandedColumns] = useState<Set<string>>(new Set())

  // Build pivot data structure
  const pivotData = useMemo(() => {
    if (!data.length) return { rowTree: {}, columnTree: {}, cells: new Map() }

    const rowTree: Record<string, PivotNode> = {}
    const columnTree: Record<string, PivotNode> = {}
    const cells = new Map<string, PivotCell>()

    // Helper function to build tree nodes
    const buildNode = (
      tree: Record<string, PivotNode>,
      path: string[],
      item: T,
      fieldIds: string[]
    ): PivotNode => {
      if (path.length === 0) return null as any

      const [currentKey, ...restPath] = path
      const fieldId = fieldIds[path.length - 1]
      const field = fields.find(f => f.id === fieldId)
      
      if (!tree[currentKey]) {
        tree[currentKey] = {
          key: currentKey,
          label: field ? String(item[field.accessor as keyof T] || currentKey) : currentKey,
          level: fieldIds.length - path.length,
          isExpanded: config.expandAll || false,
          data: []
        }
      }

      tree[currentKey].data.push(item)

      if (restPath.length > 0) {
        if (!tree[currentKey].children) {
          tree[currentKey].children = {}
        }
        buildNode(tree[currentKey].children!, restPath, item, fieldIds)
      }

      return tree[currentKey]
    }

    // Process each data item
    data.forEach(item => {
      // Build row paths
      const rowPath = config.rows.map(fieldId => {
        const field = fields.find(f => f.id === fieldId)
        return field ? String(item[field.accessor as keyof T] || '') : ''
      })

      // Build column paths
      const columnPath = config.columns.map(fieldId => {
        const field = fields.find(f => f.id === fieldId)
        return field ? String(item[field.accessor as keyof T] || '') : ''
      })

      // Build trees
      if (rowPath.length > 0) {
        buildNode(rowTree, rowPath.reverse(), item, config.rows.slice().reverse())
      }
      if (columnPath.length > 0) {
        buildNode(columnTree, columnPath.reverse(), item, config.columns.slice().reverse())
      }

      // Create cells for value aggregation
      const cellKey = `${rowPath.join('|')}::${columnPath.join('|')}`
      
      config.values.forEach(valueConfig => {
        const field = fields.find(f => f.id === valueConfig.field)
        if (!field) return

        const cellValue = item[field.accessor as keyof T]
        const existingCell = cells.get(`${cellKey}::${valueConfig.field}`)

        if (existingCell) {
          existingCell.count++
          switch (valueConfig.aggregation) {
            case 'sum':
            case 'avg':
              existingCell.value += Number(cellValue) || 0
              break
            case 'count':
              existingCell.value++
              break
            case 'min':
              existingCell.value = Math.min(existingCell.value, Number(cellValue) || 0)
              break
            case 'max':
              existingCell.value = Math.max(existingCell.value, Number(cellValue) || 0)
              break
            case 'last':
              existingCell.value = cellValue
              break
          }
        } else {
          let initialValue: any
          switch (valueConfig.aggregation) {
            case 'sum':
            case 'avg':
              initialValue = Number(cellValue) || 0
              break
            case 'count':
              initialValue = 1
              break
            case 'min':
            case 'max':
              initialValue = Number(cellValue) || 0
              break
            case 'first':
            case 'last':
              initialValue = cellValue
              break
            default:
              initialValue = cellValue
          }

          cells.set(`${cellKey}::${valueConfig.field}`, {
            rowPath,
            columnPath,
            value: initialValue,
            count: 1
          })
        }
      })
    })

    // Calculate averages
    cells.forEach(cell => {
      const valueConfig = config.values.find(v => {
        const cellKey = `${cell.rowPath.join('|')}::${cell.columnPath.join('|')}::${v.field}`
        return cells.has(cellKey)
      })
      
      if (valueConfig?.aggregation === 'avg' && cell.count > 0) {
        cell.value = cell.value / cell.count
      }
    })

    return { rowTree, columnTree, cells }
  }, [data, fields, config])

  // Flatten tree for rendering
  const flattenTree = useCallback((
    tree: Record<string, PivotNode>,
    expanded: Set<string>,
    pathPrefix = ''
  ): (PivotNode & { path: string; indent: number })[] => {
    const result: (PivotNode & { path: string; indent: number })[] = []

    Object.values(tree).forEach(node => {
      const currentPath = pathPrefix ? `${pathPrefix}|${node.key}` : node.key
      
      result.push({
        ...node,
        path: currentPath,
        indent: node.level
      })

      if (node.children && (expanded.has(currentPath) || config.expandAll)) {
        result.push(...flattenTree(node.children, expanded, currentPath))
      }
    })

    return result
  }, [config.expandAll])

  const flatRowNodes = useMemo(() => 
    flattenTree(pivotData.rowTree, expandedRows), 
    [pivotData.rowTree, expandedRows, flattenTree]
  )

  const flatColumnNodes = useMemo(() => 
    flattenTree(pivotData.columnTree, expandedColumns),
    [pivotData.columnTree, expandedColumns, flattenTree]
  )

  // Toggle expansion
  const toggleRowExpansion = useCallback((path: string) => {
    setExpandedRows(prev => {
      const next = new Set(prev)
      if (next.has(path)) {
        next.delete(path)
      } else {
        next.add(path)
      }
      return next
    })
  }, [])

  const toggleColumnExpansion = useCallback((path: string) => {
    setExpandedColumns(prev => {
      const next = new Set(prev)
      if (next.has(path)) {
        next.delete(path)
      } else {
        next.add(path)
      }
      return next
    })
  }, [])

  // Render configuration panel
  const ConfigurationPanel = () => (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Settings className="w-5 h-5" />
          <span>Pivot Configuration</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Rows Configuration */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Row Fields</label>
            <Select
              value={config.rows[0] || ''}
              onValueChange={(value) => {
                onConfigChange?.({
                  ...config,
                  rows: value ? [value] : []
                })
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select row field" />
              </SelectTrigger>
              <SelectContent>
                {fields.map(field => (
                  <SelectItem key={field.id} value={field.id}>
                    {field.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Columns Configuration */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Column Fields</label>
            <Select
              value={config.columns[0] || ''}
              onValueChange={(value) => {
                onConfigChange?.({
                  ...config,
                  columns: value ? [value] : []
                })
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select column field" />
              </SelectTrigger>
              <SelectContent>
                {fields.map(field => (
                  <SelectItem key={field.id} value={field.id}>
                    {field.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Values Configuration */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Value Field</label>
            <div className="flex space-x-2">
              <Select
                value={config.values[0]?.field || ''}
                onValueChange={(value) => {
                  if (value) {
                    onConfigChange?.({
                      ...config,
                      values: [{ 
                        field: value, 
                        aggregation: config.values[0]?.aggregation || 'sum' 
                      }]
                    })
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select value field" />
                </SelectTrigger>
                <SelectContent>
                  {fields.filter(f => f.type === 'number').map(field => (
                    <SelectItem key={field.id} value={field.id}>
                      {field.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={config.values[0]?.aggregation || 'sum'}
                onValueChange={(value: any) => {
                  if (config.values[0]) {
                    onConfigChange?.({
                      ...config,
                      values: [{
                        ...config.values[0],
                        aggregation: value
                      }]
                    })
                  }
                }}
              >
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sum">Sum</SelectItem>
                  <SelectItem value="avg">Avg</SelectItem>
                  <SelectItem value="count">Count</SelectItem>
                  <SelectItem value="min">Min</SelectItem>
                  <SelectItem value="max">Max</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  if (loading) {
    return (
      <div className={cn('flex items-center justify-center h-64', className)}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    )
  }

  return (
    <div className={className}>
      {showConfiguration && <ConfigurationPanel />}
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5" />
            <span>Pivot Table</span>
          </CardTitle>
          
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse border border-gray-200 dark:border-gray-700">
              {/* Column Headers */}
              <thead>
                <tr>
                  {config.rows.map(rowFieldId => {
                    const field = fields.find(f => f.id === rowFieldId)
                    return (
                      <th key={rowFieldId} className="border border-gray-200 dark:border-gray-700 px-3 py-2 bg-gray-50 dark:bg-gray-800 text-left">
                        {field?.label}
                      </th>
                    )
                  })}
                  
                  {flatColumnNodes.map(colNode => (
                    <th
                      key={colNode.path}
                      className="border border-gray-200 dark:border-gray-700 px-3 py-2 bg-gray-50 dark:bg-gray-800 text-center"
                    >
                      <div className="flex items-center justify-center space-x-1">
                        {colNode.children && (
                          <button
                            onClick={() => toggleColumnExpansion(colNode.path)}
                            className="hover:bg-gray-200 dark:hover:bg-gray-700 p-1 rounded"
                          >
                            {expandedColumns.has(colNode.path) || config.expandAll ? (
                              <ChevronDown className="w-3 h-3" />
                            ) : (
                              <ChevronRight className="w-3 h-3" />
                            )}
                          </button>
                        )}
                        <span>{colNode.label}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              {/* Data Rows */}
              <tbody>
                {flatRowNodes.map(rowNode => (
                  <tr key={rowNode.path} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    {/* Row headers */}
                    {config.rows.map((_, index) => (
                      <td
                        key={index}
                        className="border border-gray-200 dark:border-gray-700 px-3 py-2"
                        style={{ paddingLeft: `${rowNode.indent * 20 + 12}px` }}
                      >
                        {index === config.rows.length - 1 && (
                          <div className="flex items-center space-x-1">
                            {rowNode.children && (
                              <button
                                onClick={() => toggleRowExpansion(rowNode.path)}
                                className="hover:bg-gray-200 dark:hover:bg-gray-700 p-1 rounded"
                              >
                                {expandedRows.has(rowNode.path) || config.expandAll ? (
                                  <ChevronDown className="w-3 h-3" />
                                ) : (
                                  <ChevronRight className="w-3 h-3" />
                                )}
                              </button>
                            )}
                            <span>{rowNode.label}</span>
                          </div>
                        )}
                      </td>
                    ))}

                    {/* Data cells */}
                    {flatColumnNodes.map(colNode => {
                      const cellKey = `${rowNode.path}::${colNode.path}::${config.values[0]?.field}`
                      const cell = pivotData.cells.get(cellKey)
                      
                      return (
                        <td
                          key={colNode.path}
                          className="border border-gray-200 dark:border-gray-700 px-3 py-2 text-center"
                        >
                          {cell ? (
                            typeof cell.value === 'number' 
                              ? cell.value.toLocaleString()
                              : String(cell.value)
                          ) : '-'}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default PivotTable