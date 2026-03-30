'use client';

import * as React from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, X } from 'lucide-react';
import { type DateRange } from 'react-day-picker';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface DateRangeCalendarPickerProps {
  value: DateRange | undefined;
  onChange: (date: DateRange | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  error?: string;
}

export function DateRangeCalendarPicker({
  value,
  onChange,
  placeholder,
  disabled,
  className,
  error,
}: DateRangeCalendarPickerProps) {
  const [open, setOpen] = React.useState(false);
  const previousFromRef = React.useRef<Date | undefined>(undefined);  // To track the previous 'from' date selection so that user can select same start and end date as we override the default behavior of react-day-picker(ie automatically setting both from and to on same single date click)

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(undefined);
    previousFromRef.current = undefined;
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={'outline'}
          disabled={disabled}
          className={cn(
            'focus:border-primary-500 focus:ring-primary-500 h-12 w-full justify-start rounded-lg border border-gray-100 bg-gray-50 px-3 py-2 text-left text-sm font-normal shadow-sm placeholder:text-gray-500 focus:bg-gray-50 focus:ring-2 focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-800 dark:bg-gray-900 dark:placeholder:text-gray-400 dark:focus:bg-gray-900',
            error ? 'border-red-500 focus:ring-red-500' : '',
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4 text-gray-500 focus:text-gray-900 dark:text-gray-400 dark:focus:text-gray-100" />
          <span className="flex-1">
            {value?.from ? (
              value.to ? (
                value.from.getTime() !== value.to.getTime() ? (
                  <>
                    {format(value.from, 'LLL dd, y')} -{' '}
                    {format(value.to, 'LLL dd, y')}
                  </>
                ) : (
                  <span>
                    {format(value.from, 'LLL dd, y')} <span className="text-xs text-muted-foreground">(Single Day)</span>
                  </span>
                )
              ) : (
                format(value.from, 'LLL dd, y')
              )
            ) : (
              <span>
                {placeholder || 'Pick a date range'}
              </span>
            )}
          </span>
          {value?.from && (
            <X
              className="ml-2 h-3.5 w-3.5 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              onClick={handleClear}
            />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="range"
          selected={value}
          onSelect={(newDate: DateRange | undefined) => {
            // Handle the selection logic
            if (!newDate?.from) {
              // User cleared the selection
              onChange(undefined);
              previousFromRef.current = undefined;
              return;
            }

            // Check if react-day-picker auto-set both from and to to the same date
            if (newDate.from && newDate.to && newDate.from.getTime() === newDate.to.getTime()) {
              // Check if user clicked the same date twice (confirming same start and end date)
              if (previousFromRef.current && previousFromRef.current.getTime() === newDate.from.getTime()) {
                // User clicked same date twice - set both from and to, then close
                onChange({ from: newDate.from, to: newDate.from });
                setOpen(false);
                previousFromRef.current = undefined;
              } else {
                // First click on this date - set only from, keep to undefined
                onChange({ from: newDate.from, to: undefined });
                previousFromRef.current = newDate.from;
                // Don't close the popover - let user select end date
              }
            } else if (newDate.from && newDate.to) {
              // User selected two different dates - close the popover
              onChange(newDate);
              setOpen(false);
              previousFromRef.current = undefined;
            } else {
              // Only from date is set (normal first selection)
              onChange(newDate);
              previousFromRef.current = newDate.from;
              // Don't close the popover
            }
          }}
          initialFocus
          numberOfMonths={2}
          disabled={{
            after: new Date(),
            before: new Date(
              new Date().setFullYear(new Date().getFullYear() - 1)
            ),
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
