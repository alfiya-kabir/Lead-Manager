import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input, type InputProps } from '@/components/ui/Input';

const PasswordInput = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const togglePasswordVisibility = () => setShowPassword((prev) => !prev);

    const eyeIcon = (
      <button
        type="button"
        onClick={togglePasswordVisibility}
        disabled={props.disabled}
        className={cn(
          'flex items-center justify-center w-10 text-gray-600 transition-colors',
          props.disabled
            ? 'cursor-not-allowed opacity-50'
            : 'cursor-pointer hover:text-gray-800'
        )}
        aria-label={showPassword ? 'Hide password' : 'Show password'}
      >
        {showPassword ? (
          <Eye className="h-5 w-5 text-blue-500" />
        ) : (
          <EyeOff className="h-5 w-5" />
        )}
      </button>
    );

    return (
      <Input
        type={showPassword ? 'text' : 'password'}
        className={className}
        ref={ref}
        suffix={eyeIcon}
        {...props}
      />
    );
  }
);

PasswordInput.displayName = 'PasswordInput';

export { PasswordInput };
