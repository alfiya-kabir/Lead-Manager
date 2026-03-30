import React from 'react'
import { MoreHorizontal, Eye, Edit, Copy, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/portalled-dropdown-menu'
import { useTranslation } from 'react-i18next'
import { Tooltip } from '@/components/ui/Tooltip'

interface ListingActionsMenuProps {
    onView: (e?: React.MouseEvent) => void
    onEdit: (e?: React.MouseEvent) => void
    onCopy?: (e?: React.MouseEvent) => void
    onDelete: (e?: React.MouseEvent) => void
    deleteDisabled?: boolean
    labels?: {
        view?: string;
        edit?: string;
        copy?: string;
        delete?: string;
    };
    tooltipContent?: string;
}

export const ListingActionsMenu: React.FC<ListingActionsMenuProps> = ({
    onView,
    onEdit,
    onCopy,
    onDelete,
    deleteDisabled,
    labels,
    tooltipContent
}) => {
    const { t } = useTranslation('modules')

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    className="h-10 w-12 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                    onClick={(e) => e.stopPropagation()}
                >
                    <MoreHorizontal className="h-6 w-6" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onView(e) }} className="cursor-pointer">
                    <Eye className="mr-2 h-4 w-4" />
                    <span>{labels?.view || t('common:view', 'View')}</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit(e) }} className="cursor-pointer">
                    <Edit className="mr-2 h-4 w-4" />
                    <span>{labels?.edit || t('common:edit', 'Edit')}</span>
                </DropdownMenuItem>
                {/* {onCopy && (
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onCopy(e) }} className="cursor-pointer">
                        <Copy className="mr-2 h-4 w-4" />
                        <span>{labels?.copy || t('common:copy', 'Copy')}</span>
                    </DropdownMenuItem>
                )} */}
                <Tooltip 
                    content={deleteDisabled ? (tooltipContent || t('common:unpublishToDelete', "Unpublish to delete")) : undefined} 
                    disabled={!deleteDisabled} 
                    side="left"
                    wrapperClassName="w-full flex"
                    minWidth={'8rem'}
                >
                    <DropdownMenuItem
                        onClick={(e) => { 
                            e.stopPropagation(); 
                            if (!deleteDisabled) onDelete(e); 
                        }}
                        className={`w-full ${deleteDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50'}`}
                    >
                        <Trash2 className="mr-2 h-4 w-4" />
                        <span>{labels?.delete || t('common:delete', 'Delete')}</span>
                    </DropdownMenuItem>
                </Tooltip>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
