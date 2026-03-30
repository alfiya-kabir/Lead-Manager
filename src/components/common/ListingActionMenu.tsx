import React from 'react'
import { MoreHorizontal } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/portalled-dropdown-menu'
import { cn } from '@/lib/utils'

export interface ActionItem {
    label: string
    icon?: LucideIcon
    onClick: () => void
    variant?: 'default' | 'danger'
    className?: string
}

export interface ListingActionMenuProps {
    actions: ActionItem[]
    triggerClassName?: string
    contentClassName?: string
}

export const ListingActionMenu: React.FC<ListingActionMenuProps> = ({
    actions,
    triggerClassName,
    contentClassName
}) => {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    className={cn(
                        "h-10 w-12 p-0 text-muted-foreground hover:bg-muted hover:text-foreground",
                        triggerClassName
                    )}
                >
                    <MoreHorizontal className="h-6 w-6" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className={cn("w-40", contentClassName)}>
                {actions.map((action, index) => {
                    const Icon = action.icon
                    const isDanger = action.variant === 'danger'

                    return (
                        <DropdownMenuItem
                            key={`${action.label}-${index}`}
                            onClick={action.onClick}
                            className={cn(
                                "cursor-pointer",
                                isDanger && "text-red-600 focus:text-red-600 focus:bg-red-50",
                                action.className
                            )}
                        >
                            {Icon && <Icon className="mr-2 h-4 w-4" />}
                            <span>{action.label}</span>
                        </DropdownMenuItem>
                    )
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
