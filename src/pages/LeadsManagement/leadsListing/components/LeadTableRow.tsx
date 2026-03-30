import React from 'react';
import type { TableRowProps as LeadTableRowProps, LeadHeader } from '@/types/lead-types';
import { ActionButtons } from './Actions/ActionsButtons';
import ClippedText from '@/components/common/ClippedText';
import { cn } from '@/lib/utils';

export const LeadTableRow: React.FC<LeadTableRowProps> = ({
  lead,
  headers,
  onView,
  onDelete,
  onHistory
}) => {
  const isHighlighted = lead.highlighted === true || lead.highlighted === 'true';

  const renderCell = (header: LeadHeader) => {
    const fieldName = header.fieldName;
    // Try original key, then lowercase key as fallback
    const rawValue = lead[fieldName] !== undefined ? lead[fieldName] : lead[fieldName.toLowerCase()];
    const value = rawValue !== undefined && rawValue !== null ? String(rawValue) : '-';

    // Simple raw rendering for all dynamic fields
    return (
      <div className={cn(
        "text-sm transition-colors",
        isHighlighted ? "text-foreground font-semibold" : "text-muted-foreground font-semibold"
      )}>
        <ClippedText
          text={value}
          maxWidth="min(150px, 20vw)"
        />
      </div>
    );
  };

  return (
    <tr
      className={cn(
        "border shadow-md border-gray-100 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900/50 cursor-pointer transition-colors",
        isHighlighted && "bg-violet-50 dark:bg-violet-900/20"
      )}
      onClick={() => onView(lead)}
    >
      {(headers || []).map((header) => (
        <td key={header.id} className="p-3">
          {renderCell(header)}
        </td>
      ))}

      {/* Actions */}
      <td className="p-2 text-center">
        <ActionButtons
          lead={lead}
          onView={onView}
          onDelete={onDelete}
          onHistory={onHistory}
        />
      </td>
    </tr>
  );
};
