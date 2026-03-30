import * as React from "react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/Label";

export interface RadioGroupOption {
  value: string;
  label: string;
}

interface RadioGroupProps {
  options: RadioGroupOption[];
  value?: string;
  onChange: (value: string) => void;
  name: string;
  disabled?: boolean;
  className?: string;
}

export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  ({ options, value, onChange, name, disabled, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("grid gap-2 pt-2", className)}
        {...props}
      >
        {options.map((option) => {
          const id = `${name}-${option.value}`;
          return (
            <div key={option.value} className="flex items-start space-x-2 w-full">
              <input
                type="radio"
                id={id}
                name={name}
                value={option.value}
                checked={value === option.value}
                onChange={(e) => onChange(e.target.value)}
                disabled={disabled}
                className="h-4 w-4 mt-1 rounded-full border border-gray-300 text-primary focus:ring-primary disabled:cursor-not-allowed disabled:opacity-50 shrink-0"
              />
              <Label
                htmlFor={id}
                className={cn(
                  "text-sm font-medium leading-normal break-all flex-1 min-w-0 peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
                  disabled && "opacity-50 cursor-not-allowed text-muted-foreground"
                )}
              >
                {option.label}
              </Label>
            </div>
          );
        })}
      </div>
    );
  }
);

RadioGroup.displayName = "RadioGroup";
