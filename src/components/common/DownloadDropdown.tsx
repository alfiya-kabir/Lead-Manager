import React from 'react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/Button';
import { Download } from 'lucide-react';
import { Tooltip } from '@/components';

import { Loader2 } from 'lucide-react';

interface DownloadDropdownProps {
  handleDownloadTemplate: (fileType: 'EXCEL' | 'CSV') => void;
  disabled?: boolean;
  isLoading?: boolean;
  toolTipText?: string;
  disabledTooltip?: string;
  tooltipMinWidth?: string | number;
}

export const DownloadDropdown: React.FC<DownloadDropdownProps> = ({
  handleDownloadTemplate,
  disabled,
  isLoading,
  toolTipText,
  disabledTooltip,
  tooltipMinWidth
}) => {
  const tooltipContent = disabled && disabledTooltip ? disabledTooltip : toolTipText;
  
  return (
    <Tooltip content={tooltipContent} side="left" minWidth={tooltipMinWidth}>
      <div className={disabled ? 'cursor-not-allowed' : ''}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild disabled={disabled || isLoading}>
            <Button 
              variant="outline" 
              className="group" 
              disabled={disabled || isLoading}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
              ) : (
                <Download className="h-4 w-4 text-blue-500 transition-colors group-hover:text-purple-600" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => handleDownloadTemplate('EXCEL')}>
              Excel
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleDownloadTemplate('CSV')}>
              CSV
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Tooltip>
  );
};
