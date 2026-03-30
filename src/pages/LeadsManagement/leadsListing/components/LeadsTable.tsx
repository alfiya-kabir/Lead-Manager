import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { TableHeader } from './TableHeader';
import { TableRow } from './TableRow';
import type { LeadsTableProps, SortField, Lead } from '@/types/lead-types';
import { useTranslation } from 'react-i18next';
import { TableRowSkeleton } from '@/components/common/TableRowSkeleton';

export const LeadsTable: React.FC<LeadsTableProps> = ({
  leads,
  loading,
  sortConfig,
  onSort,
  onEdit,
  onView,
  onDelete,
  onHistory,
}) => {

  const { t } = useTranslation('modules');

  const handleSort = (field: SortField) => {
    onSort(field);
  };

  const handleEdit = (leadId: number, field: string, value: any) => {
    if (onEdit) {
      onEdit(leadId, field, value);
    }
  };

  const handleView = (lead: Lead) => {
    onView(lead);
  };

  const handleDelete = (leadId: number) => {
    onDelete(leadId);
  };

  const handleHistory = (lead: Lead) => {
    onHistory(lead);
  };

  // Empty state
  const renderEmptyState = () => (
    <tr>
      <td colSpan={7} className="p-8 text-center">
        <div className="text-muted-foreground text-lg mb-2">{t('leads.noLeadsFound')}</div>
        <div className="text-sm text-muted-foreground">
          {leads.length === 0 ? 'Create your first lead to get started' : 'Try adjusting your search filters'}
        </div>
      </td>
    </tr>
  );

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              {/* Table Header */}
              <TableHeader sortConfig={sortConfig} onSort={handleSort} />

              {/* Table Body */}
              <tbody>
                {loading ? (
                  <TableRowSkeleton columns={7} isActionColumn={true} />
                ) : leads.length === 0 ? (
                  renderEmptyState()
                ) : (
                  leads.map((lead) => (
                    <TableRow
                      key={lead.id}
                      lead={lead}
                      onEdit={handleEdit}
                      onView={handleView}
                      onDelete={handleDelete}
                      onHistory={handleHistory}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};