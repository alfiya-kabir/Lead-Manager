/**
 * FormBuilderCard Component
 */

import { Card, CardContent } from '@/components/ui/Card'
import { FileText, Edit, Trash2, Eye, Copy } from 'lucide-react'
import { Tooltip } from '@/components/ui/Tooltip'
import { StatusBadge } from '@/components/ui/StatusBadge'
import ClippedText from '@/components/common/ClippedText'

interface FormBuilderCardProps {
  form: {
    id: number
    title: string
    description: string
    active: boolean
    status: string
    createdByName: string
    managedByName: string
    fieldsCount: number
    totalSubmissions: number
  }
  onView: () => void
  onEdit: () => void
  onCopy: () => void
  onDelete: (form: any) => void
  t: any
}

export const FormBuilderCard = ({
  form,
  onView,
  onEdit,
  onCopy,
  onDelete,
  t
}: FormBuilderCardProps) => {
   const isPublished = form.status?.toLowerCase() === 'published';
  return (
    <Card className="relative p-6">
      {/* Action Buttons - Top Right */}
      <div className="absolute right-4 top-4 flex gap-2">
        <Tooltip content={t('formBuilder.view')} side="top">
          <Eye
            className="h-4 w-4 text-green-400 cursor-pointer transition-colors hover:text-green-600"
            onClick={onView}
          />
        </Tooltip>
        {/* <Tooltip content={t('formBuilder.copy')} side="top">
          <Copy
            className="h-4 w-4 cursor-pointer text-yellow-500 transition-colors hover:text-yellow-600"
            onClick={onCopy}
          />
        </Tooltip> */}
        <Tooltip content={t('formBuilder.edit')} side="top">
          <Edit
            className="h-4 w-4 cursor-pointer text-blue-400 transition-colors hover:text-blue-600"
            onClick={onEdit}
          />
        </Tooltip>
       

        <Tooltip
          content={isPublished ? "Unpublish to delete the form" : "Delete"}
          // disabled={!isPublished}
          side="top"
          minWidth={'8rem'}
        >
          <Trash2
            className={`h-4 w-4 transition-colors ${
              isPublished
                ? 'text-gray-400 cursor-not-allowed opacity-50'
                : 'text-red-400 cursor-pointer focus:text-red-600 focus:bg-red-50'
            }`}
            onClick={() => {
              if (!isPublished) onDelete(form);
            }}
          />
        </Tooltip>
      </div>

      <CardContent className="flex flex-col space-y-4 text-left p-0 pt-2">
        {/* Avatar + Name (Form Icon + Title) */}
        <div className="grid grid-cols-[auto,1fr] items-center gap-3">
          {/* Icon/Avatar */}
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <FileText className="h-7 w-7 text-indigo-600" />
          </div>
          <div className="min-w-0">
            <ClippedText
              text={form.title}
              maxWidth="100%"
              className="font-medium tracking-tight text-foreground pt-2"
            />
            <p className="text-sm font-light text-muted-foreground truncate">
              @{form.managedByName || 'System'}
            </p>
          </div>
        </div>

        {/* Status Badges */}
        <div className="flex gap-2">
          <StatusBadge status={form.status} type="status" />
          <Tooltip content={t('formBuilder.managedBy')} side="top">
            <StatusBadge status={form.managedByName} type="userRole" />
          </Tooltip>
        </div>

        {/* Description - After badges, no title as requested */}
        <p className="text-sm text-muted-foreground line-clamp-3 font-normal">
          {form.description}
        </p>

        {/* Divider - Same as UserManagement */}
        <div className="my-4 h-px bg-gray-200 dark:bg-gray-700" />

        {/* Details grid - Same as UserManagement */}
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">
              {t('formBuilder.managedBy')}
            </span>
            <ClippedText
              text={form.managedByName}
              maxWidth="100%"
              className="font-bold text-gray-600 dark:text-gray-400 text-sm"
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">
              {t('formBuilder.createdBy')}
            </span>
            <ClippedText
              text={form.createdByName}
              maxWidth="100%"
              className="font-bold text-gray-600 dark:text-gray-400 text-sm"
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">
              {t('formBuilder.totalSubmissions')}
            </span>
            <span className="font-bold text-gray-600 dark:text-gray-400 text-sm">
              {form.totalSubmissions}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase text-gray-500 dark:text-gray-400 font-medium">
              {t('formBuilder.fields')}
            </span>
            <span className="font-bold text-gray-600 dark:text-gray-400 text-sm">
              {form.fieldsCount}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
