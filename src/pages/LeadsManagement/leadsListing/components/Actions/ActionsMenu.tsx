import React, { useState } from 'react';
import { MoreHorizontal, Eye, Trash2, History, Activity } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/portalled-dropdown-menu';
import type { ActionButtonsProps } from '@/types/lead-types';
import { useTranslation } from 'react-i18next';
import { useLeadStore } from '@/store';

export const ActionMenu: React.FC<ActionButtonsProps> = ({
  lead,
  onView,
  onDelete,
  onHistory
}) => {
  const { t } = useTranslation('modules');
  const [isOpen, setIsOpen] = useState(false);
  const { openUpdateDrawer } = useLeadStore();

  const handleView = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(false);
    onView(lead);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(false);
    onDelete(lead.id);
  };
  
  // const handleHistory = (e: React.MouseEvent) => {
  //   e.stopPropagation();
  //   setIsOpen(false);
  //   onHistory(lead);
  // }

  const handleUpdate = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(false);
    openUpdateDrawer(lead.id);
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-10 w-12 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <MoreHorizontal className="h-6 w-6" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem onClick={handleView} className="cursor-pointer">
          <Eye className="mr-2 h-4 w-4" />
          <span>{t('common.view')}</span>
        </DropdownMenuItem>
        {/* <DropdownMenuItem onClick={handleHistory} className="cursor-pointer">
          <History className="mr-2 h-4 w-4" />
          <span>{t('common.history')}</span>
        </DropdownMenuItem> */}
        <DropdownMenuItem onClick={handleUpdate} className="cursor-pointer">
          <Activity className="mr-2 h-4 w-4" />
          <span>{t('leads.updateStatusAssignee')}</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={handleDelete}
          className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
        >
          <Trash2 className="mr-2 h-4 w-4" />
          <span>{t('common.delete')}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};