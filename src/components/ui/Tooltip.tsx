import React, { useState } from 'react'
import { cn } from '@/lib/utils'

interface TooltipProps {
  children: React.ReactNode
  content?: React.ReactNode
  side?: 'top' | 'right' | 'bottom' | 'left'
  className?: string
  disabled?: boolean
  wrapperClassName?: string
  wrapperStyle?: React.CSSProperties
  minWidth?: string | number
}

interface TooltipProviderProps {
  children: React.ReactNode
}

interface TooltipTriggerProps {
  children: React.ReactNode
  asChild?: boolean
}

interface TooltipContentProps {
  children: React.ReactNode
  className?: string
}

// Context for tooltip state
const TooltipContext = React.createContext<{
  isOpen: boolean
  setIsOpen: (open: boolean) => void
}>({
  isOpen: false,
  setIsOpen: () => { }
})

/**
 * TooltipProvider
 * - noop provider for backward compatibility
 * - allows you to keep existing <TooltipProvider> imports without breaking
 */
export function TooltipProvider({ children }: TooltipProviderProps) {
  return <>{children}</>
}

/**
 * Simple Tooltip (self-contained)
 */
export function Tooltip({ children, content, side = 'top', className, disabled = false, wrapperClassName, wrapperStyle, minWidth }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false)

  const showTooltip = !disabled && isVisible && content

  return (
    <div
      className={cn("relative inline-block", wrapperClassName)}
      style={wrapperStyle}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      {showTooltip && (
        <div
          className={cn(
            'absolute z-50 px-3 py-2 text-sm font-medium bg-gradient-card rounded-md shadow-md',
            'animate-slide-up-fade',
            side === 'top' && 'bottom-full mb-2 left-1/2 md:left-auto md:right-0 -translate-x-1/2',
            side === 'bottom' && 'top-full mt-2 left-1/2 md:left-auto md:right-0 -translate-x-1/2',
            side === 'left' && 'right-full mr-2 top-1/2 -translate-y-1/2',
            side === 'right' && 'left-full ml-2 top-1/2 -translate-y-1/2',
            className
          )}
          style={{ 
            minWidth: minWidth || '6rem',
            whiteSpace: 'normal',
            wordBreak: 'break-word',
            textAlign: 'center'
           }}
        >
          {content}
          {/* Arrow; commented arrow for now, for using gradient bg */}
          {/* <div
            className={cn(
              'absolute w-2 h-2 bg-gray-900 dark:bg-gray-700 transform rotate-45',
              side === 'top' && 'top-full left-1/2 -translate-x-1/2 -translate-y-1/2',
              side === 'bottom' && 'bottom-full left-1/2 -translate-x-1/2 translate-y-1/2',
              side === 'left' && 'left-full top-1/2 -translate-x-1/2 -translate-y-1/2',
              side === 'right' && 'right-full top-1/2 translate-x-1/2 -translate-y-1/2'
            )}
          /> */}
        </div>
      )}
    </div>
  )
}

/**
 * Compound API — Trigger
 */
export function TooltipTrigger({ children, asChild = false }: TooltipTriggerProps) {
  const { setIsOpen } = React.useContext(TooltipContext)

  const handleMouseEnter = () => setIsOpen(true)
  const handleMouseLeave = () => setIsOpen(false)

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      onMouseEnter: handleMouseEnter,
      onMouseLeave: handleMouseLeave,
    } as any)
  }

  return (
    <div onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      {children}
    </div>
  )
}

/**
 * Compound API — Content
 */
export function TooltipContent({ children, className }: TooltipContentProps) {
  const { isOpen } = React.useContext(TooltipContext)

  if (!isOpen) return null

  return (
    <div
      className={cn(
        'absolute z-50 px-3 py-2 text-sm font-medium text-muted-foreground  rounded-md shadow-md bg-gradient-card',
        'animate-slide-up-fade',
        'bottom-full mb-2 left-1/2 -translate-x-1/2',
        className
      )}
    >
      {children}
      {/* Arrow; commented arrow for now, for using gradient bg */}
      {/* <div className="absolute top-full left-1/2 w-2 h-2 bg-gray-100 dark:bg-gray-800 transform rotate-45 -translate-x-1/2 -translate-y-1/2" /> */}
    </div>
  )
}

/**
 * Compound API — Root
 */
export function CompoundTooltip({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <TooltipContext.Provider value={{ isOpen, setIsOpen }}>
      <div className="relative inline-block">
        {children}
      </div>
    </TooltipContext.Provider>
  )
}

export { CompoundTooltip as TooltipRoot }

export default Tooltip
