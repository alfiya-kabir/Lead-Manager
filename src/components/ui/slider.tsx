import * as React from "react"
import { cn } from "@/lib/utils"

export interface SliderProps {
  value?: number[]
  onValueChange?: (value: number[]) => void
  disabled?: boolean
  min?: number
  max?: number
  step?: number
  className?: string
}

const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  ({ 
    value = [0], 
    onValueChange, 
    disabled = false, 
    min = 0, 
    max = 100, 
    step = 1,
    className 
  }, ref) => {
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (!disabled && onValueChange) {
        onValueChange([parseInt(event.target.value)])
      }
    }

    return (
      <div
        ref={ref}
        className={cn(
          "relative flex w-full touch-none select-none items-center",
          className
        )}
      >
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value[0]}
          onChange={handleChange}
          disabled={disabled}
          className={cn(
            "w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer",
            "slider::-webkit-slider-thumb:appearance-none slider::-webkit-slider-thumb:h-4 slider::-webkit-slider-thumb:w-4 slider::-webkit-slider-thumb:rounded-full slider::-webkit-slider-thumb:bg-primary",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        />
      </div>
    )
  }
)
Slider.displayName = "Slider"

export { Slider }