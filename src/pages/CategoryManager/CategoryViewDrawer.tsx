import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/Drawer';
import { useTranslation } from 'react-i18next';
import type { DynamicField, DynamicFieldType } from '@/types/lead-types';
import { cn } from '@/lib/utils';
import { useEffect, useState, useMemo } from 'react';
import { FieldRenderer } from '@/pages/LeadsManagement/leadCreation/fields/FieldRenderer';
import TenantReferenceDataService from '@/services/tenant-reference-data-service';
import { FormSkeleton } from '@/components/ui/Skeleton';
import { Badge } from '@/components/ui/Badge';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { CategoryDetail } from '@/types/reference-data';
import type { FormField } from '@/types/forms';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  categoryId: number | null;
}



// Helper function to normalize field type to valid dynamic field types
const normalizeFieldType = (
  fieldType: string | undefined
): DynamicFieldType => {
  if (!fieldType) return 'TEXT';

  const validTypes: DynamicFieldType[] = [
    'TEXT',
    'EMAIL',
    'PHONE',
    'TEXTAREA',
    'DROPDOWN',
    'DROPDOWN_URL',
    'BOOLEAN',
    'DATE',
    'DATETIME',
    'MULTISELECT',
    'RADIO',
    'CHECKBOX',
    'NUMBER',
    'DECIMAL',
    'TIME',
    'CURRENCY',
  ];

  const upperType = fieldType.toUpperCase();
  return validTypes.includes(upperType as DynamicFieldType)
    ? (upperType as DynamicFieldType)
    : 'TEXT';
};

// Enhanced field type to include language code - extending DynamicField to be compatible with FieldRenderer
interface FieldWithLanguage extends DynamicField {
  languageCode: string;
}

export const CategoryViewDrawer = ({ isOpen, onClose, categoryId }: Props) => {
  const { t } = useTranslation('forms');
  const [categoryDetail, setCategoryDetail] = useState<CategoryDetail | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);

  // State to hold field values, for user to interact with fields
  const [fieldValues, setFieldValues] = useState<Record<string, any>>({});

  useEffect(() => {
    const fetchCategoryDetail = async () => {
      if (categoryId && isOpen) {
        setIsLoading(true);
        try {
          const response =
            await TenantReferenceDataService.getCategoryViewById(categoryId);
          setCategoryDetail(response || null);

          // Initialize field values based on category detail
          if (response) {
            const initialValues: Record<string, any> = {};
            response.fieldNames.forEach((field: any, index: any) => {
              initialValues[field.fieldName] = undefined; // or set a default value if needed
            });
            setFieldValues(initialValues);
          }
        } catch (error) {
          setCategoryDetail(null);
          setFieldValues({});
        } finally {
          setIsLoading(false);
        }
      } else if (!isOpen) {
        // Reset when drawer is closed
        setCategoryDetail(null);
        setFieldValues({});
      }
    };

    fetchCategoryDetail();
  }, [categoryId, isOpen]);

  // Handle field changes
  const handleFieldChange = (fieldName: string, value: any) => {
    setFieldValues((prev) => ({
      ...prev,
      [fieldName]: value,
    }));
  };

  // Handle field blur
  const handleFieldBlur = (fieldName: string) => {
    // In view mode, we don't really need to do anything on blur
    // But keeping the function for consistency with FieldRenderer props
  };

  // Convert category data to multiple DynamicField format for each language
  const dynamicFields = useMemo((): FieldWithLanguage[] => {
    if (!categoryDetail) return [];

    return categoryDetail.fieldNames.map((field, index) => {
      // Transform referenceData to the expected format for this specific language
      const dataItem = categoryDetail.referenceData.map((item) => {
        // Get the label for the current field's language or default to the first one
        const label =
          item.uiLabels.find(
            (label) => label.languageCode === field.languageCode
          )?.uiLabel ||
          item.uiLabels[0]?.uiLabel ||
          item.itemKey;

        return {
          sortOrder: item.sortOrder,
          itemLabel: label,
          itemKey: item.itemKey, // Additional field for reference
        };
      });

      return {
        dynamicFieldId: Number(`${categoryDetail.id}${index}`), // Convert to a unique number
        dynamicFieldName: field.fieldName,
        dynamicFieldType: normalizeFieldType(categoryDetail.fieldType),
        required: false, // Not required in view mode
        sortOrder: index + 1,
        default: true, // Show as basic field
        dataItem: dataItem,
        value: fieldValues[field.fieldName], // Use the current value from state
        languageCode: field.languageCode, // Add language code for display
      };
    });
  }, [categoryDetail, fieldValues]);

  // if (!categoryDetail) {
  //   return null;
  // }

  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent size="lg">
        <DrawerHeader>
          <div className="flex items-center gap-2">
            <DrawerTitle className="text-lg font-semibold">
              {categoryDetail?.fieldType}
            </DrawerTitle>
            {categoryDetail?.version && (
              <Badge
                className={cn(
                  'rounded-full px-2.5 py-0.5 text-xs font-semibold',
                  'border-blue-200 bg-blue-100 text-blue-800 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                )}
                variant="outline"
              >
                v{categoryDetail.version}
              </Badge>
            )}
          </div>
        </DrawerHeader>
        <DrawerBody>
          {isLoading ? (
            <div className="mt-4">
              <FormSkeleton fieldCount={1} />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 p-2">
              {categoryDetail && (
                <>
                  <div className="mb-4 rounded-lg border bg-gray-50 p-4 dark:bg-gray-800">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex gap-2">
                        <StatusBadge
                          status={
                            categoryDetail.archived
                              ? 'ARCHIVED'
                              : categoryDetail.active
                                ? 'ACTIVE'
                                : 'INACTIVE'
                          }
                          type="status"
                        />
                        {categoryDetail.hierarchical && (
                          <Badge
                            variant="outline"
                            className="border-purple-200 bg-purple-100 font-normal text-purple-800 dark:border-purple-800 dark:bg-purple-900/20 dark:text-purple-400"
                          >
                            {t('common.hierarchical', 'Hierarchical')}
                          </Badge>
                        )}
                        {!categoryDetail.hierarchical && (
                          <Badge
                            variant="outline"
                            className="border-blue-200 bg-blue-100 font-normal text-blue-800 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-400"
                          >
                            {t('common.flat', 'Flat')}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                       {t('common.key', 'Key')}:
                      </span>
                      <p className="m-0 text-gray-700 dark:text-gray-300">
                        {categoryDetail?.categoryKey}
                      </p>
                    </div>

                    <div>
                      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                       {t('common.description', 'Description')}:
                      </span>
                      <p className="mt-1 text-gray-700 dark:text-gray-300">
                        {categoryDetail?.description}
                      </p>
                    </div>
                  </div>
                </>
              )}
              {dynamicFields.length > 0 ? (
                dynamicFields.map((field, index) => (
                  <div
                    key={field.dynamicFieldId}
                    className="relative space-y-2 p-1"
                  >
                    <div className="relative">
                      <FieldRenderer
                        field={field}
                        value='' // Always empty in view mode
                        error={undefined}
                        touched={false}
                        onChange={handleFieldChange}
                        onBlur={handleFieldBlur}
                        disabled={false}
                      />
                      <Badge
                        variant="outline"
                        className="absolute right-2 top-0.5 -translate-y-1/2 transform border-blue-200 bg-blue-100 font-normal text-blue-800 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-400"
                      >
                        {field.languageCode}
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center">
                  <p className="text-muted-foreground">
                    {t('label.noFieldsConfigured')}
                  </p>
                </div>
              )}
            </div>
          )}
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
};
