
// This is a custom input component for the form builder canvas, allowing for different styling variants and an optional edit icon.
import React from 'react';
import { cn } from '@/lib/utils';
import { PencilIcon } from 'lucide-react';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  iconPosition?: 'left' | 'right';
  variant?: 'default' | 'title' | 'description' | 'centered';
  textColor?: string;
}

export const FormInput: React.FC<FormInputProps> = ({
  label,
  iconPosition = 'right',
  variant = 'default',
  textColor,
  className,
  style,
  ...props
}) => {
  // Make title styling common
  const baseStyles =
    'w-full border border-none rounded-md px-3 py-2 pr-9 bg-transparent placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring';

  // Only text differences per variant
  const variantStyles = {
    default: 'text-sm',
    title: 'text-2xl font-bold',
    description: 'text-sm',
    centered: 'text-sm text-center italic',
  };

  const inputContent = (
    <input
      className={cn(baseStyles, variantStyles[variant], "break-all", className)}
      style={{ color: textColor, ...style }}
      {...props}
    />
  );

  return (
    <label className="relative block group">
      {iconPosition === 'left' && (
        <PencilIcon
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
        />
      )}

      {inputContent}

      {iconPosition === 'right' && (
        <PencilIcon
          size={18}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
        />
      )}
    </label>
  );
};