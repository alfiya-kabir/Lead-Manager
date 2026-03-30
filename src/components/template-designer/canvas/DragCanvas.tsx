import React, {  useRef, useCallback } from 'react'
import { useDrag, useDrop, DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import {  Trash2, Copy, Lock, Unlock } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

export interface CanvasItem {
  id: string
  type: string
  position: { x: number; y: number }
  size: { width: number; height: number }
  props: Record<string, any>
  locked?: boolean
  hidden?: boolean
  zIndex?: number
}

export interface CanvasGridConfig {
  enabled: boolean
  size: number
  snapToGrid: boolean
  showGrid: boolean
}

interface DragCanvasProps {
  items: CanvasItem[]
  onItemsChange: (items: CanvasItem[]) => void
  selectedItemId?: string
  onSelectionChange: (itemId: string | null) => void
  gridConfig: CanvasGridConfig
  onGridConfigChange: (config: CanvasGridConfig) => void
  canvasSize: { width: number; height: number }
  zoom: number
  onZoomChange: (zoom: number) => void
  className?: string
  readOnly?: boolean
}

const ITEM_TYPE = 'CANVAS_ITEM'

/**
 * DragCanvas Component
 * Main canvas for drag-and-drop template designer
 */
export function DragCanvas({
  items,
  onItemsChange,
  selectedItemId,
  onSelectionChange,
  gridConfig,
  onGridConfigChange,
  canvasSize,
  zoom,
  onZoomChange,
  className,
  readOnly = false
}: DragCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null)
  // const [isDragging, setIsDragging] = useState(false)
  // const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })

  // Canvas drop handler
  const [{ isOver, canDrop }, drop] = useDrop({
    accept: [ITEM_TYPE, 'PALETTE_ITEM'],
    drop: (item: any, monitor) => {
      if (!canvasRef.current || readOnly) return

      const canvasRect = canvasRef.current.getBoundingClientRect()
      const offset = monitor.getClientOffset()
      
      if (!offset) return

      const position = {
        x: Math.round((offset.x - canvasRect.left) / zoom),
        y: Math.round((offset.y - canvasRect.top) / zoom)
      }

      // Snap to grid if enabled
      if (gridConfig.enabled && gridConfig.snapToGrid) {
        position.x = Math.round(position.x / gridConfig.size) * gridConfig.size
        position.y = Math.round(position.y / gridConfig.size) * gridConfig.size
      }

      if (item.isFromPalette) {
        // Adding new item from palette
        const newItem: CanvasItem = {
          id: `item-${Date.now()}`,
          type: item.type,
          position,
          size: item.defaultSize || { width: 200, height: 100 },
          props: item.defaultProps || {}
        }
        onItemsChange([...items, newItem])
        onSelectionChange(newItem.id)
      } else if (item.id) {
        // Moving existing item
        updateItemPosition(item.id, position)
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop()
    })
  })

  // Update item position
  const updateItemPosition = useCallback((itemId: string, position: { x: number; y: number }) => {
    const updatedItems = items.map(item => 
      item.id === itemId ? { ...item, position } : item
    )
    onItemsChange(updatedItems)
  }, [items, onItemsChange])

  // Update item size
  const updateItemSize = useCallback((itemId: string, size: { width: number; height: number }) => {
    const updatedItems = items.map(item =>
      item.id === itemId ? { ...item, size } : item
    )
    onItemsChange(updatedItems)
  }, [items, onItemsChange])

  // Delete item
  const deleteItem = useCallback((itemId: string) => {
    const updatedItems = items.filter(item => item.id !== itemId)
    onItemsChange(updatedItems)
    if (selectedItemId === itemId) {
      onSelectionChange(null)
    }
  }, [items, onItemsChange, selectedItemId, onSelectionChange])

  // Duplicate item
  const duplicateItem = useCallback((itemId: string) => {
    const itemToDuplicate = items.find(item => item.id === itemId)
    if (!itemToDuplicate) return

    const newItem: CanvasItem = {
      ...itemToDuplicate,
      id: `item-${Date.now()}`,
      position: {
        x: itemToDuplicate.position.x + 20,
        y: itemToDuplicate.position.y + 20
      }
    }
    
    onItemsChange([...items, newItem])
    onSelectionChange(newItem.id)
  }, [items, onItemsChange, onSelectionChange])

  // Toggle item lock
  const toggleItemLock = useCallback((itemId: string) => {
    const updatedItems = items.map(item =>
      item.id === itemId ? { ...item, locked: !item.locked } : item
    )
    onItemsChange(updatedItems)
  }, [items, onItemsChange])

  // Handle canvas click
  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onSelectionChange(null)
    }
  }, [onSelectionChange])

  // Grid styles
  const gridStyle = gridConfig.enabled && gridConfig.showGrid ? {
    backgroundImage: `
      linear-gradient(to right, rgba(0, 0, 0, 0.1) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(0, 0, 0, 0.1) 1px, transparent 1px)
    `,
    backgroundSize: `${gridConfig.size * zoom}px ${gridConfig.size * zoom}px`
  } : {}

  // Combine refs
  const combinedRef = useCallback((node: HTMLDivElement) => {
    canvasRef.current = node
    drop(node)
  }, [drop])

  return (
    <div className={cn('relative overflow-hidden', className)}>
      {/* Canvas */}
      <div
        ref={combinedRef}
        className={cn(
          'relative bg-white dark:bg-gray-900 border-2 border-dashed',
          isOver && canDrop ? 'border-blue-400 bg-blue-50 dark:bg-blue-950/20' : 'border-gray-300 dark:border-gray-600',
          'select-none'
        )}
        style={{
          width: canvasSize.width * zoom,
          height: canvasSize.height * zoom,
          transform: `scale(${zoom})`,
          transformOrigin: 'top left',
          ...gridStyle
        }}
        onClick={handleCanvasClick}
      >
        {/* Canvas Items */}
        {items
          .filter(item => !item.hidden)
          .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
          .map(item => (
            <CanvasItemComponent
              key={item.id}
              item={item}
              isSelected={selectedItemId === item.id}
              isReadOnly={readOnly}
              onSelect={() => onSelectionChange(item.id)}
              onMove={(position) => updateItemPosition(item.id, position)}
              onResize={(size) => updateItemSize(item.id, size)}
              onDelete={() => deleteItem(item.id)}
              onDuplicate={() => duplicateItem(item.id)}
              onToggleLock={() => toggleItemLock(item.id)}
              gridConfig={gridConfig}
            />
          ))}

        {/* Drop indicator */}
        {isOver && canDrop && (
          <div className="absolute inset-0 bg-blue-200 dark:bg-blue-800 opacity-20 pointer-events-none" />
        )}
      </div>

      {/* Canvas Info */}
      <div className="absolute top-2 left-2 bg-white dark:bg-gray-800 px-2 py-1 rounded text-xs text-gray-600 dark:text-gray-400 shadow">
        {Math.round(zoom * 100)}% • {canvasSize.width}×{canvasSize.height}
      </div>
    </div>
  )
}

/**
 * Individual canvas item component
 */
interface CanvasItemProps {
  item: CanvasItem
  isSelected: boolean
  isReadOnly: boolean
  onSelect: () => void
  onMove: (position: { x: number; y: number }) => void
  onResize: (size: { width: number; height: number }) => void
  onDelete: () => void
  onDuplicate: () => void
  onToggleLock: () => void
  gridConfig: CanvasGridConfig
}

function CanvasItemComponent({
  item,
  isSelected,
  isReadOnly,
  onSelect,
  onMove,
  onResize,
  onDelete,
  onDuplicate,
  onToggleLock,
  gridConfig
}: CanvasItemProps) {
  const [{ isDragging }, dragRef] = useDrag({
    type: ITEM_TYPE,
    item: { id: item.id, type: item.type },
    canDrag: !item.locked && !isReadOnly,
    collect: (monitor) => ({
      isDragging: monitor.isDragging()
    })
  })

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    onSelect()
  }, [onSelect])

  return (
    <div
      ref={dragRef as unknown as  React.RefObject<HTMLDivElement>}
      className={cn(
        'absolute cursor-pointer group',
        isDragging && 'opacity-50',
        isSelected && 'ring-2 ring-blue-500 ring-offset-2 ring-offset-white dark:ring-offset-gray-900',
        item.locked && 'cursor-not-allowed opacity-75'
      )}
      style={{
        left: item.position.x,
        top: item.position.y,
        width: item.size.width,
        height: item.size.height,
        zIndex: item.zIndex || 0
      }}
      onMouseDown={handleMouseDown}
    >
      {/* Item Content */}
      <div className="w-full h-full border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 rounded shadow-sm">
        <div className="p-2 text-sm text-gray-700 dark:text-gray-300">
          {item.type} Component
        </div>
      </div>

      {/* Selection Controls */}
      {isSelected && !isReadOnly && (
        <div className="absolute -top-8 left-0 flex items-center space-x-1 bg-blue-500 text-white px-2 py-1 rounded text-xs">
          <Button
            variant="ghost"
            size="sm"
            className="h-5 w-5 p-0 hover:bg-blue-600"
            onClick={(e) => {
              e.stopPropagation()
              onDuplicate()
            }}
          >
            <Copy className="w-3 h-3" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            className="h-5 w-5 p-0 hover:bg-blue-600"
            onClick={(e) => {
              e.stopPropagation()
              onToggleLock()
            }}
          >
            {item.locked ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            className="h-5 w-5 p-0 hover:bg-red-600"
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      )}

      {/* Resize handles */}
      {isSelected && !item.locked && !isReadOnly && (
        <>
          {/* Corner handles */}
          <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-blue-500 border border-white cursor-nw-resize" />
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 border border-white cursor-ne-resize" />
          <div className="absolute -top-1 -left-1 w-3 h-3 bg-blue-500 border border-white cursor-nw-resize" />
          <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-blue-500 border border-white cursor-ne-resize" />
        </>
      )}
    </div>
  )
}

/**
 * Canvas provider with DnD context
 */
export function CanvasProvider({ children }: { children: React.ReactNode }) {
  return (
    <DndProvider backend={HTML5Backend}>
      {children}
    </DndProvider>
  )
}

export default DragCanvas