import * as React from "react"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"
import { cn } from "@/lib/utils"

export interface CommonTooltipProps {
    children: React.ReactNode
    content?: React.ReactNode
    side?: 'top' | 'right' | 'bottom' | 'left'
    className?: string
    disabled?: boolean
    wrapperClassName?: string
    wrapperStyle?: React.CSSProperties
    minWidth?: string | number
    variant?: 'default' | 'large'
}

/**
 * CommonTooltip Component
 * Uses Radix UI Tooltip Primitive for portaled rendering.
 * Best for layouts where tooltips might be clipped by overflow:hidden.
 */
export const CommonTooltip = ({
    children,
    content,
    side = 'top',
    className,
    disabled = false,
    wrapperClassName,
    wrapperStyle,
    minWidth,
    variant = 'default'
}: CommonTooltipProps) => {
    if (disabled || !content) return <>{children}</>

    return (
        <TooltipPrimitive.Provider>
            <TooltipPrimitive.Root delayDuration={200}>
                <TooltipPrimitive.Trigger asChild>
                    <div className={cn("inline-block", wrapperClassName)} style={wrapperStyle}>
                        {children}
                    </div>
                </TooltipPrimitive.Trigger>
                <TooltipPrimitive.Portal>
                    <TooltipPrimitive.Content
                        side={side}
                        sideOffset={12}
                        className={cn(
                            "z-[100] overflow-hidden bg-gradient-card shadow-2xl border border-blue-500/30 dark:border-blue-400/30 backdrop-blur-md animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 text-foreground",
                            variant === 'large' ? 'px-5 py-3 rounded-2xl text-sm' : 'px-4 py-2.5 rounded-xl text-xs font-semibold',
                            className
                        )}
                        style={{
                            minWidth: minWidth || (variant === 'large' ? '12rem' : '10rem'),
                            maxWidth: variant === 'large' ? '20rem' : '18rem',
                            textAlign: 'center',
                            lineHeight: variant === 'large' ? '1.5' : '1.4'
                        }}
                    >
                        {content}
                    </TooltipPrimitive.Content>
                </TooltipPrimitive.Portal>
            </TooltipPrimitive.Root>
        </TooltipPrimitive.Provider>
    )
}

export default CommonTooltip;
