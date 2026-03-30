import { useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import { DynamicForm } from '@/components/forms/DynamicForm';

interface Props {
  onCancel?: () => void;
  editTemplate: any | null;
}

export const TemplateView = ({ onCancel, editTemplate }: Props) => {
  const fieldsForRender = useMemo(() => {
    const fields = editTemplate?.dynamicField || editTemplate?.dynamicFields || [];
    if (!fields || fields.length === 0) {
      return [];
    }
    return fields
      .sort((a: any, b: any) => (a.sortOrder || 0) - (b.sortOrder || 0))
      .map((field: any) => {
        const hasEditableProperty = field.hasOwnProperty('isEditable');
        return {
          dynamicFieldId: field.dynamicFieldId,
          dynamicFieldName: field.dynamicFieldName,
          dynamicFieldType: field.dynamicFieldType,
          dataItem: field.dataItem || [],
          sortOrder: field.sortOrder,
          required: String(field.required) === 'true' || field.required === true,
          ...(hasEditableProperty && {
            isEditable: String(field.isEditable) === 'true' || field.isEditable === true,
          }),
          default: String(field.default) === 'true' || field.default === true,
        };
      });
  }, [editTemplate]);

  if (!editTemplate) {
    return null;
  }

  return (
    <Card className="dark:shadow-md-dark dark:hover:shadow-md-dark shadow-md transition-all duration-300 hover:shadow-md">
      <CardHeader className="border-b pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex w-full flex-col gap-1">
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-col">
                <div className="flex items-center gap-3">
                  <span className="text-xl font-bold">
                    {editTemplate.name || 'Template'}
                  </span>
                  {editTemplate.version && (
                    <Badge
                      className={cn(
                        'rounded-full px-2.5 py-0.5 text-xs font-semibold',
                        'border-blue-200 bg-blue-100 text-blue-800 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                      )}
                      variant="outline"
                    >
                      v{editTemplate.version}
                    </Badge>
                  )}
                  {editTemplate.status && (
                    <Badge
                      className={cn(
                        'rounded-full px-2.5 py-0.5 text-xs font-semibold',
                        editTemplate.status.toUpperCase() === 'DEPLOYED'
                          ? 'border-green-200 bg-green-100 text-green-800 dark:border-green-800 dark:bg-green-900/30 dark:text-green-400'
                          : 'border-yellow-200 bg-yellow-100 text-yellow-800 dark:border-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                      )}
                      variant="outline"
                    >
                      {editTemplate.status.toUpperCase() === 'DEPLOYED'
                        ? 'Live'
                        : 'Draft'}
                    </Badge>
                  )}
                </div>
                {(editTemplate.category || editTemplate.industry) && (
                  <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {editTemplate.category && (
                      <span>{editTemplate.category}</span>
                    )}
                    {editTemplate.category && editTemplate.industry && (
                      <span className="mx-1">|</span>
                    )}
                    {editTemplate.industry && (
                      <span>{editTemplate.industry}</span>
                    )}
                  </div>
                )}
              </div>
            </div>
            {editTemplate.description && (
              <p className="mt-1 max-w-4xl text-sm font-normal text-gray-500 dark:text-gray-400">
                {editTemplate.description}
              </p>
            )}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 p-6 pt-6">
        <div className="flex items-center gap-3 rounded-lg border border-blue-100 bg-blue-50/50 px-4 py-2 text-xs text-blue-800 dark:border-blue-800 dark:bg-blue-900/10 dark:text-blue-200">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Badge className="border-blue-200 bg-blue-100 px-2 py-0 text-[10px] font-bold text-blue-800 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                Editable
              </Badge>
              <span className="text-gray-600 dark:text-gray-400">
                Field is editable in lead.
              </span>
            </div>
          </div>
        </div>
        <DynamicForm
          formTitle=""
          fields={fieldsForRender}
          isLoading={false}
          isSubmitting={false}
          onSubmit={() => { }}
          onCancel={onCancel || (() => { })}
          initialValues={{}}
          isEditMode={false}
          hideWrapper={true}
          viewOnly={true}
          showEditableStatus={true}
        />
        <div className="flex justify-end gap-3 pt-6">
          <Button
            variant="outline"
            onClick={onCancel}
            className="px-6"
            type="button"
          >
            Close
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
