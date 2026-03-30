import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { GitBranch, Eye, Copy, Edit, Trash2, Trash } from 'lucide-react'
import { Tooltip } from '@/components/ui/Tooltip'
import { StatusBadge } from '@/components/ui/StatusBadge'
import ClippedText from '@/components/common/ClippedText'
import type { WorkflowListItem } from '@/types/workflow'
import { formatDate } from '@/utils/timeZoneUtils'

interface WorkflowCardProps {
    workflow: WorkflowListItem
    onView: () => void
    onEdit: () => void
    onCopy: () => void
    onDelete: (workflow: WorkflowListItem) => void
    t: any
}

export const WorkflowCard = ({
    workflow,
    onView,
    onEdit,
    onCopy,
    onDelete,
    t
}: WorkflowCardProps) => {
    return (
        <Card className="relative p-6">
            <div className="absolute right-4 top-4 flex gap-2">
                <Tooltip content={t('dashboard.card.viewTooltip', 'View')} side="top">
                    <Eye
                        className="h-4 w-4 cursor-pointer text-green-400 transition-colors hover:text-green-600"
                        onClick={onView}
                    />
                </Tooltip>
                {/* <Tooltip content={t('workflow.copy', 'Copy')} side="top">
                    <Copy
                        className="h-4 w-4 cursor-pointer text-yellow-500 transition-colors hover:text-yellow-600"
                        onClick={onCopy}
                    />
                </Tooltip> */}
                <Tooltip content={t('dashboard.card.editTooltip', 'Edit')} side="top">
                    <Edit
                        className="h-4 w-4 cursor-pointer text-blue-400 transition-colors hover:text-blue-600"
                        onClick={onEdit}
                    />
                </Tooltip>
                <Tooltip
                    content={t('dashboard.card.deleteTooltip', 'Delete')}
                    side="top"
                >
                    <Trash2
                        className="h-4 w-4 cursor-pointer text-red-400 transition-colors hover:text-red-500"
                        onClick={() => onDelete(workflow)}
                    />
                </Tooltip>
            </div>

            <CardContent className="flex flex-col space-y-4 text-left p-0 pt-2">
                <div className="grid grid-cols-[auto,1fr] items-center gap-3">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                        <GitBranch className="h-7 w-7 text-indigo-600" />
                    </div>
                    <div className="min-w-0">
                        <ClippedText
                            text={workflow.name}
                            maxWidth="100%"
                            className="font-medium tracking-tight text-foreground pt-2"
                        />
                        {/* <p className="text-sm font-light text-muted-foreground truncate">
                            @{workflow.managedByName || 'System'}
                        </p> */}
                    </div>
                </div>

                <div className="flex gap-2">
                    <StatusBadge status={workflow.status} type="status" />
                    <Tooltip content={t('dashboard.card.categoryTooltip', 'Category')} side="top">
                        <StatusBadge status={workflow.category} type="userRole" />
                    </Tooltip>
                </div>

                {/* <p className="text-sm text-muted-foreground line-clamp-3 font-normal">
                    {workflow.description}
                </p> */}

                <div className="my-4 h-px bg-gray-200 dark:bg-gray-700" />

                <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="flex flex-col gap-1">
                        <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">
                            {t('dashboard.card.createdBy', 'Created By')}
                        </span>
                        <ClippedText
                            text={workflow.createdBy || 'N/A'}
                            maxWidth="100%"
                            className="font-bold text-gray-600 dark:text-gray-400 text-sm"
                        />
                    </div>
                    {/* <div className="flex flex-col gap-1">
                        <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">
                            {t('workflow.nodesCount', 'Nodes Count')}
                        </span>
                        <span className="font-bold text-gray-600 dark:text-gray-400 text-sm">
                            {workflow.nodesCount}
                        </span>
                    </div>
                    <div className="flex flex-col gap-1">
                        <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">
                            {t('workflow.applications', 'Applications')}
                        </span>
                        <ClippedText
                            text={workflow.applications}
                            maxWidth="100%"
                            className="font-bold text-gray-600 dark:text-gray-400 text-sm"
                        />
                    </div> */}
                    <div className="flex flex-col gap-1">
                        <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">
                            {t('dashboard.card.createdAt', 'Created At')}
                        </span>
                        <span className="font-bold text-gray-600 dark:text-gray-400 text-sm">
                            {formatDate(workflow.createdAt)}
                        </span>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
