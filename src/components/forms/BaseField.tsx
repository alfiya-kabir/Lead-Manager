/**                                                                                                                                
 * Base wrapper component for all form fields                                                                                      
 * Handles common layout, labels, validation errors, and required indicators                                                       
 */

import type { FormField, BaseFieldProps } from '@/types/forms';
import React from 'react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { CommonTooltip } from '@/components/ui/CommonTooltip';

export const BaseField: React.FC<Omit<BaseFieldProps, 'value' | 'onChange' | 'onBlur'> & {
  children: React.ReactNode,
  isSubmitting?: boolean,
  isSubmitted?: boolean,
  hideLabel?: boolean,
  showEditableCheckbox?: boolean,
  isEditable?: boolean,
  onEditableChange?: (checked: boolean) => void,
  showEditableStatus?: boolean,
  hasEditableProperty?: boolean
}> = ({
  field,
  children,
  error,
  touched = false,
  isSubmitting = false,
  isSubmitted = false,
  hideLabel = false,
  showEditableCheckbox = false,
  isEditable = true,
  onEditableChange,
  showEditableStatus = false,
  hasEditableProperty = true,
  disabled = false,
}) => {
    // Determine if field should show required indicator
    const showRequiredIndicator = !!field.required;

    // Determine if we should show error
    // Show error if field is touched and has error, OR if form has been submitted and there's an error
    const showError = (touched && error) || (isSubmitted && error);

    return (
      <div className="space-y-2 relative group/field">
        {/* Label and Editable Toggle */}
        {!hideLabel && (
          <div className="flex justify-between items-start py-1">
            <label className={cn(
              "block text-sm font-medium text-foreground flex items-center gap-2",
              disabled && "opacity-50 cursor-not-allowed"
            )}>
              <div className="flex items-center gap-1.5">
                <span>
                  {field?.label || field.dynamicFieldName}
                  {showRequiredIndicator && <span className="ml-1 text-red-500">*</span>}
                </span>
              </div>
            </label>

            {/* Editable Pill Toggle/Badge */}
            {hasEditableProperty && (showEditableCheckbox || showEditableStatus) && (
              <div className="flex items-center">
                <CommonTooltip
                  content={
                    showEditableCheckbox
                      ? isEditable
                        ? "Click to make non-editable"
                        : "Click to make editable"
                      : isEditable
                        ? "This field is editable in lead form"
                        : "This field is not editable in lead form"
                  }
                  side="top"
                >
                  <div
                    onClick={() =>
                      showEditableCheckbox && onEditableChange?.(!isEditable)
                    }
                    className={cn(
                      'cursor-default transition-all duration-200',
                      showEditableCheckbox && 'cursor-pointer active:scale-95',
                      disabled && 'opacity-50 cursor-not-allowed'
                    )}
                  >
                    <Badge
                      className={cn(
                        'text-[10px] font-bold px-2 py-0.5 rounded-full border',
                        isEditable
                          ? 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800'
                          : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700',
                        disabled && 'opacity-50 cursor-not-allowed'
                      )}
                    >
                      {isEditable ? 'Editable' : 'Editable'}
                    </Badge>
                  </div>
                </CommonTooltip>
              </div>
            )}
          </div>
        )}

        {/* Field content */}
        {children}

        {/* Helper text */}
        {field?.helperText && (
          <p className="text-xs text-muted-foreground">{field.helperText}</p>
        )}

        {/* Error message */}
        {showError && (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        )}
      </div>
    );
  };