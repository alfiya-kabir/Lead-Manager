import type { ReactNode } from 'react'
import { useFieldArray } from 'react-hook-form'
import type { Control } from 'react-hook-form'
import { Plus, Trash2, GripVertical, Copy } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { cn } from '@/lib/utils'

export interface FieldArrayItem {
  id: string
  [key: string]: any
}

export interface FieldArrayManagerProps {
  control: Control<any>
  name: string
  renderItem: (item: FieldArrayItem, index: number, helpers: FieldArrayHelpers) => ReactNode
  defaultItem?: Partial<FieldArrayItem>
  minItems?: number
  maxItems?: number
  allowReorder?: boolean
  allowDuplicate?: boolean
  addButtonText?: string
  addButtonPosition?: 'top' | 'bottom' | 'both'
  itemClassName?: string
  containerClassName?: string
  emptyStateText?: string
  emptyStateIcon?: ReactNode
}

interface FieldArrayHelpers {
  remove: (index: number) => void
  duplicate: (index: number) => void
  moveUp: (index: number) => void
  moveDown: (index: number) => void
  canMoveUp: boolean
  canMoveDown: boolean
  canRemove: boolean
  canDuplicate: boolean
}

/**
 * FieldArrayManager Component
 * Manages dynamic arrays of form fields with add/remove/reorder functionality
 */
export function FieldArrayManager({
  control,
  name,
  renderItem,
  defaultItem = {},
  minItems = 0,
  maxItems = Infinity,
  allowReorder = false,
  allowDuplicate = true,
  addButtonText = 'Add Item',
  addButtonPosition = 'bottom',
  itemClassName,
  containerClassName,
  emptyStateText = 'No items added yet',
  emptyStateIcon
}: FieldArrayManagerProps) {
  const { fields, append, remove, move, insert } = useFieldArray({
    control,
    name
  })

  const handleAdd = () => {
    if (fields.length >= maxItems) return
    
    append({
      ...defaultItem,
      id: crypto.randomUUID()
    } as any)
  }

  const handleRemove = (index: number) => {
    if (fields.length <= minItems) return
    remove(index)
  }

  const handleDuplicate = (index: number) => {
    if (fields.length >= maxItems) return
    
    const itemToDuplicate = fields[index]
    const duplicatedItem = {
      ...itemToDuplicate,
      id: crypto.randomUUID()
    }
    
    insert(index + 1, duplicatedItem as any)
  }

  const handleMoveUp = (index: number) => {
    if (index <= 0) return
    move(index, index - 1)
  }

  const handleMoveDown = (index: number) => {
    if (index >= fields.length - 1) return
    move(index, index + 1)
  }

  const createHelpers = (index: number): FieldArrayHelpers => ({
    remove: () => handleRemove(index),
    duplicate: () => handleDuplicate(index),
    moveUp: () => handleMoveUp(index),
    moveDown: () => handleMoveDown(index),
    canMoveUp: allowReorder && index > 0,
    canMoveDown: allowReorder && index < fields.length - 1,
    canRemove: fields.length > minItems,
    canDuplicate: allowDuplicate && fields.length < maxItems
  })

  const AddButton = ({ position }: { position: string }) => (
    <Button
      type="button"
      variant="outline"
      onClick={handleAdd}
      disabled={fields.length >= maxItems}
      className={cn(
        'flex items-center space-x-2',
        position === 'top' && 'mb-4',
        position === 'bottom' && 'mt-4'
      )}
    >
      <Plus className="w-4 h-4" />
      <span>{addButtonText}</span>
      {maxItems !== Infinity && (
        <span className="text-sm text-gray-500">
          ({fields.length}/{maxItems})
        </span>
      )}
    </Button>
  )

  const EmptyState = () => (
    <Card className="border-dashed border-2 border-gray-300 dark:border-gray-600">
      <CardContent className="flex flex-col items-center justify-center py-12 text-center">
        {emptyStateIcon || (
          <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
            <Plus className="w-6 h-6 text-gray-400" />
          </div>
        )}
        <p className="text-gray-600 dark:text-gray-400 mb-4">{emptyStateText}</p>
        <Button
          type="button"
          variant="outline"
          onClick={handleAdd}
          disabled={maxItems === 0}
        >
          <Plus className="w-4 h-4 mr-2" />
          {addButtonText}
        </Button>
      </CardContent>
    </Card>
  )

  return (
    <div className={cn('space-y-4', containerClassName)}>
      {/* Top Add Button */}
      {(addButtonPosition === 'top' || addButtonPosition === 'both') && fields.length > 0 && (
        <AddButton position="top" />
      )}

      {/* Field Array Items */}
      {fields.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-4">
          {fields.map((field, index) => (
            <Card key={field.id} className={cn('relative', itemClassName)}>
              <CardContent className="pt-6">
                {/* Item Controls */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    {allowReorder && (
                      <div className="flex items-center space-x-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMoveUp(index)}
                          disabled={index === 0}
                          className="h-8 w-8 p-0"
                        >
                          <GripVertical className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                    
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Item {index + 1}
                    </span>
                  </div>

                  <div className="flex items-center space-x-1">
                    {allowReorder && (
                      <>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMoveUp(index)}
                          disabled={!createHelpers(index).canMoveUp}
                          className="h-8 w-8 p-0"
                          title="Move up"
                        >
                          ↑
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMoveDown(index)}
                          disabled={!createHelpers(index).canMoveDown}
                          className="h-8 w-8 p-0"
                          title="Move down"
                        >
                          ↓
                        </Button>
                      </>
                    )}

                    {allowDuplicate && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDuplicate(index)}
                        disabled={!createHelpers(index).canDuplicate}
                        className="h-8 w-8 p-0"
                        title="Duplicate"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemove(index)}
                      disabled={!createHelpers(index).canRemove}
                      className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Item Content */}
                <div>
                  {renderItem(field as FieldArrayItem, index, createHelpers(index))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Bottom Add Button */}
      {(addButtonPosition === 'bottom' || addButtonPosition === 'both') && (
        <AddButton position="bottom" />
      )}

      {/* Field Array Summary */}
      {fields.length > 0 && (
        <div className="text-sm text-gray-500 dark:text-gray-400 text-center">
          {fields.length} {fields.length === 1 ? 'item' : 'items'}
          {minItems > 0 && ` (minimum: ${minItems})`}
          {maxItems !== Infinity && ` (maximum: ${maxItems})`}
        </div>
      )}
    </div>
  )
}

/**
 * Simple field array for basic use cases
 */
interface SimpleFieldArrayProps {
  control: Control<any>
  name: string
  renderItem: (index: number) => ReactNode
  defaultItem?: any
  minItems?: number
  maxItems?: number
  addButtonText?: string
}

export function SimpleFieldArray({
  control,
  name,
  renderItem,
  defaultItem = {},
  minItems = 0,
  maxItems = Infinity,
  addButtonText = 'Add Item'
}: SimpleFieldArrayProps) {
  return (
    <FieldArrayManager
      control={control}
      name={name}
      renderItem={(_, index) => renderItem(index)}
      defaultItem={defaultItem}
      minItems={minItems}
      maxItems={maxItems}
      addButtonText={addButtonText}
      allowReorder={false}
      allowDuplicate={false}
    />
  )
}

export default FieldArrayManager