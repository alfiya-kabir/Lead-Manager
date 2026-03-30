import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Download, Filter, RefreshCw } from 'lucide-react';
import { ListingTable } from '@/components/common/ListingTable';
import type { ColumnDefinition, SortConfig } from '@/components/common/ListingTable/types';
import { TableRow, TableCell } from '@/components/ui/table';

interface Submission {
  id: number;
  name: string;
  email: string;
  submittedAt: string;
  status: string;
}

export const SubmissionsTab: React.FC = () => {
  const [loading] = useState(false);
  const [sortConfig, setSortConfig] = useState<SortConfig<Submission> | null>({
    field: 'submittedAt',
    direction: 'desc'
  });

  const recentSubmissions: Submission[] = [
    { id: 1, name: 'John Doe', email: 'john@example.com', submittedAt: '2024-02-23 10:30 AM', status: 'New' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', submittedAt: '2024-02-23 09:15 AM', status: 'Contacted' },
    { id: 3, name: 'Bob Wilson', email: 'bob@example.com', submittedAt: '2024-02-22 04:45 PM', status: 'Converted' },
    { id: 4, name: 'Alice Brown', email: 'alice@example.com', submittedAt: '2024-02-22 02:20 PM', status: 'New' },
    { id: 5, name: 'Charlie Davis', email: 'charlie@example.com', submittedAt: '2024-02-21 11:00 AM', status: 'Contacted' },
  ];

  const columns: ColumnDefinition<Submission>[] = [
    { key: 'name', label: 'Name', sortable: true, sortField: 'name' },
    { key: 'email', label: 'Email', sortable: true, sortField: 'email' },
    { key: 'submittedAt', label: 'Submitted At', sortable: true, sortField: 'submittedAt' },
    { key: 'status', label: 'Status', sortable: false },
    { key: 'actions', label: 'Actions', labelKey: '', sortable: false, width: 'text-right' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'New': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300';
      case 'Contacted': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
      case 'Converted': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300';
    }
  };

  const handleSort = (field: keyof Submission) => {
    if (sortConfig && sortConfig.field === field) {
      setSortConfig({
        field,
        direction: sortConfig.direction === 'asc' ? 'desc' : 'asc',
      });
    } else {
      setSortConfig({ field, direction: 'asc' });
    }
  };

  const renderRow = (submission: Submission) => (
    <tr
      key={submission.id}
      className="border shadow-md border-gray-100 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900/50 cursor-pointer transition-colors"
    >
      <td className="p-3">
        <div className="text-sm font-semibold text-foreground">
          {submission.name}
        </div>
      </td>
      <td className="p-3">
        <div className="text-sm font-semibold text-muted-foreground">
          {submission.email}
        </div>
      </td>
      <td className="p-3">
        <div className="text-sm font-semibold text-muted-foreground">
          {submission.submittedAt}
        </div>
      </td>
      <td className="p-3">
        <div className="text-sm font-semibold">
          <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(submission.status)}`}>
            {submission.status}
          </span>
        </div>
      </td>
      <td className="p-3 text-right">
        <Button variant="ghost" size="sm" className="text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20">
          View
        </Button>
      </td>
    </tr>
  );

  return (
    <div className="space-y-6">
      {/* Header Actions - Grid layout like Leads Listing */}
      {/* <div className="grid grid-cols-12 gap-3 items-center">
        <div className="col-span-12 md:col-span-8 flex gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Filter className="w-4 h-4" />
            Filter
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>
        <div className="col-span-12 md:col-span-4 flex justify-end">
          <Button variant="default" size="sm" className="gap-2">
            <Download className="w-4 h-4" />
            Export Data
          </Button>
        </div>
      </div> */}

      <ListingTable
        data={recentSubmissions}
        columns={columns}
        loading={loading}
        sortConfig={sortConfig}
        onSort={handleSort}
        renderRow={renderRow}
        emptyStateMessage="No submissions found"
        emptyStateDescription="Wait for users to submit your form to see data here."
      />
    </div>
  );
};
