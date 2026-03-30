/**
 * Main form layout component
 * Renders the form structure and all dynamic fields
 */

import React from 'react';
import { Button } from '@/components/ui/Button';
import { FieldRenderer } from './fields/FieldRenderer';
import type { DynamicField, FormState } from '@/types/lead-types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { UserCardSkeleton } from '@/components/ui/Skeleton';
import GradientArrowLeft from '@/components/ui/GradientArrowLeft';
import { useTranslation } from 'react-i18next';

interface LeadFormProps {
  fields: DynamicField[];
  formState: FormState;
  isLoading?: boolean;
  mode?: 'create' | 'view';
  onSubmit: (e: React.FormEvent) => void;
  onChange: (fieldName: string, value: any) => void;
  onBlur: (fieldName: string) => void;
  onCancel: () => void;
}

export const LeadForm: React.FC<LeadFormProps> = ({
  fields,
  formState,
  isLoading = false,
  mode = 'create',
  onSubmit,
  onChange,
  onBlur,
  onCancel,
}) => {
  const { t } = useTranslation('modules')
  const isViewMode = mode === 'view';
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(e);
  };

  // Render field grid with UserCreationForm spacing
  const renderFieldGrid = () => {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {fields.map((field, index) => (
          <div key={`${field.dynamicFieldName}-${index}`} className="space-y-2">
            <FieldRenderer
              field={field}
              value={formState.values[field.dynamicFieldName]}
              error={formState.errors[field.dynamicFieldName]}
              touched={formState.touched[field.dynamicFieldName]}
              onChange={onChange}
              onBlur={onBlur}
              disabled={isViewMode}
            />
          </div>
        ))}
      </div>
    );
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array(2)
          .fill(0)
          .map((_, index) => (
            <UserCardSkeleton key={index} />
          ))}
      </div>
    );
  }

  return (
    <div className="w-full">

      {/* Card Component from UserCreationForm */}
      <Card className="dark:shadow-md-dark dark:hover:shadow-md-dark shadow-md transition-all duration-300 hover:shadow-md">
        <CardHeader className="border-b pb-3">
          <CardTitle className="text-xl font-bold">
            {isViewMode ? t('leads.viewLeadDetails') : t('leads.createNewLead')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          {/* Form Content */}
          <form onSubmit={handleSubmit}>
            {/* Dynamic Fields Grid */}
            {fields.length > 0 ? (
              renderFieldGrid()
            ) : (
              <div className="py-8 text-center">
                <p className="text-muted-foreground">
                  No form fields configured
                </p>
              </div>
            )}

            {/* Form Actions */}
            <div className="flex justify-end gap-3 pt-4">
              {!isViewMode && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                  disabled={isLoading}
                >
                  {t('leads.cancel')}
                </Button>
              )}
              {isViewMode ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                >
                  {t('leads.close')}
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 font-semibold text-white shadow-md transition-all duration-300 hover:from-blue-600 hover:to-purple-700 hover:shadow-lg"
                >
                  {isLoading ? t('leads.creatingLead') : t('leads.createLead')}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
