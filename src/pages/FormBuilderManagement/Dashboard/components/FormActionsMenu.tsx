import React from 'react'
import { ListingActionsMenu } from '@/components/common/ListingActionsMenu'
import { useTranslation } from 'react-i18next'

interface FormActionsMenuProps {
    onView: (e?: React.MouseEvent) => void
    onEdit: (e?: React.MouseEvent) => void
    onCopy: (e?: React.MouseEvent) => void
    onDelete: (e?: React.MouseEvent) => void
    deleteDisabled?: boolean
}

export const FormActionsMenu: React.FC<FormActionsMenuProps> = ({
    onView,
    onEdit,
    onCopy,
    onDelete,
    deleteDisabled
}) => {
    const { t } = useTranslation('modules')

    return (
        <ListingActionsMenu
            onView={onView}
            onEdit={onEdit}
            onCopy={onCopy}
            onDelete={onDelete}
            deleteDisabled={deleteDisabled}
            labels={{
                view: t('formBuilder.view'),
                edit: t('formBuilder.edit'),
                copy: t('formBuilder.copy'),
                delete: t('formBuilder.delete')
            }}
            tooltipContent={t('formBuilder.unpublishToDelete', "Unpublish to delete the form")}
        />
    )
}
