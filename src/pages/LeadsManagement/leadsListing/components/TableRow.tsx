import React from 'react';
import { UserAssignee } from './InlineEditors/UserAssignee';
import { StatusEditor } from './InlineEditors/StatusEditor';
import type { TableRowProps } from '@/types/lead-types';
import { ActionButtons } from './Actions/ActionsButtons';
import ClippedText from '@/components/common/ClippedText';
import { formatDate } from '@/utils/timeZoneUtils';

export const TableRow: React.FC<TableRowProps> = ({
  lead,
  onEdit,
  onView,
  onDelete,
  onHistory
}) => {

  return (
    <tr className="border border-gray-100 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900/50 cursor-pointer"
    // onClick={() => onView(lead)}
    >
      {/* Name */}
      <td className="p-3">
        <div className="text-sm text-muted-foreground">
          <ClippedText
            text={lead.name || ''}
            maxWidth="min(150px, 20vw)"
          />
        </div>
      </td>

      {/* Email */}
      <td className="p-3">
        <div className="text-sm text-muted-foreground">
          <ClippedText
            text={lead.email || ''}
            maxWidth="min(170px, 25vw)"
          />
        </div>
      </td>

      {/* Phone */}
      <td className="p-3">
        <div className="text-sm text-muted-foreground">
          {lead.phone || '-'}
        </div>
      </td>

      {/* Created Date */}
      <td className="p-3">
        <div className="text-sm text-muted-foreground">
          {lead.createdAt ? formatDate(lead.createdAt) : '-'}
        </div>
      </td>

      {/* User - Editable */}
      <td className="p-3">
        <UserAssignee
          value={lead?.assignedTo}
          leadId={lead.id}
          field="assignedTo"
          onSave={onEdit || (() => { })}
          onCancel={() => { }}
        />
      </td>

      {/* Status - Editable */}
      <td className="p-3">
        <StatusEditor
          value={lead.status}
          leadId={lead.id}
          field="status"
          onSave={onEdit || (() => { })}
          onCancel={() => { }}
        />
      </td>

      {/* Status - Editable */}
      {/* <td className="p-3">
        <StatusEditor
          value={lead.status}
          leadId={lead.id}
          field="status"
          onSave={onEdit}
          onCancel={() => {}}
        />
      </td> */}

      {/* Actions */}
      <td className="p-3 text-center">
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