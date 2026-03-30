'use client';

import * as React from 'react';
import { Clock as ClockIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface TimePickerProps {
  value: string | null;
  onChange: (time: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  error?: string;
}

export function TimePicker({ value, onChange, placeholder, disabled, className, error }: TimePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState(value || '');

  React.useEffect(() => {
    setInputValue(value || '');
  }, [value]);

  const handleTimeSelect = (time: string) => {
    onChange(time);
    setOpen(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    
    // Validate time format (HH:MM)
    if (val === '' || /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(val)) {
      onChange(val || null);
    }
  };

  // Generate time options (every 15 minutes)
  const timeOptions = [];
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 15) {
      const formattedHour = hour.toString().padStart(2, '0');
      const formattedMinute = minute.toString().padStart(2, '0');
      timeOptions.push(`${formattedHour}:${formattedMinute}`);
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={'outline'}
          disabled={disabled}
          className={cn(
            'h-12 w-full justify-start text-left font-normal rounded-lg border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm shadow-sm placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500 focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 focus:bg-gray-50 dark:focus:bg-gray-900',
            error ? 'border-red-500 focus:ring-red-500' : '',
            className
          )}
        >
          <ClockIcon className="mr-2 h-4 w-4 text-gray-500 dark:text-gray-400 focus:text-gray-900 dark:focus:text-gray-100" />
          {inputValue || <span className="text-muted-foreground">{placeholder || 'Pick a time'}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-0">
        <div className="p-2">
          <input
            type="time"
            value={inputValue}
            onChange={handleInputChange}
            disabled={disabled}
            className="w-full p-2 mb-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />
          <div className="max-h-60 overflow-y-auto">
            {timeOptions.map((time) => (
              <Button
                key={time}
                variant="ghost"
                className="w-full justify-start"
                onClick={() => handleTimeSelect(time)}
                disabled={disabled}
              >
                {time}
              </Button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}