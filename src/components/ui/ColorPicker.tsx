import * as React from "react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/Input";
import { useDebounce } from "@/hooks/useDebounce";

interface ColorPickerProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  className?: string;
}

export function ColorPicker({ 
  value, 
  onChange, 
  label, 
  className 
}: ColorPickerProps) {
  const [localValue, setLocalValue] = useState(value || "#ffffff");
  const isInternalChange = React.useRef(false);
  const debouncedValue = useDebounce(localValue, 150);

  // Sync with prop changes if changed externally
  useEffect(() => {
    if (value && value !== localValue) {
      isInternalChange.current = false;
      setLocalValue(value);
    }
  }, [value]);

  // Handle debounced update to parent
  useEffect(() => {
    if (isInternalChange.current && debouncedValue !== value) {
      onChange(debouncedValue);
    }
  }, [debouncedValue, onChange, value]);

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    isInternalChange.current = true;
    setLocalValue(e.target.value);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    isInternalChange.current = true;
    setLocalValue(e.target.value);
  };

  const handleBlur = () => {
    onChange(localValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onChange(localValue);
      (e.target as HTMLInputElement).blur();
    }
  };

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="relative w-10 h-10 rounded-lg border border-border overflow-hidden shrink-0 shadow-sm">
        <input
          type="color"
          value={localValue}
          onChange={handleColorChange}
          className="absolute -inset-1 w-[120%] h-[120%] cursor-pointer border-none p-0 bg-transparent"
        />
      </div>
      <div className="flex-1 space-y-1">
        {label && <span className="text-xs font-medium text-muted-foreground">{label}</span>}
        <Input 
          value={localValue} 
          onChange={handleInputChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="h-8 text-xs font-mono uppercase"
          placeholder="#FFFFFF"
        />
      </div>
    </div>
  );
}
