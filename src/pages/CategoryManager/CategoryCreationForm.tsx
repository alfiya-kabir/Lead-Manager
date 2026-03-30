import { useState, useEffect, useCallback, useRef, useMemo} from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { SearchableSelect } from '@/components/ui/SearchableSelect';
import { Badge } from '@/components/ui/Badge';
import CollapsibleCard from '@/components/ui/CollapsibleCard';
import MetadataEditor from '../../components/common/MetadataEditor';
import {
  Loader2,
  ArrowLeft,
  Plus,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  X,
} from 'lucide-react';
import GradientArrowLeft from '@/components/ui/GradientArrowLeft';
import { cn } from '@/lib/utils';
import { useToast } from '@/contexts/ToastContext';
import { useAuthStore, useLanguageStore } from '@/store';
import { apiClient } from '@/lib/api-client';
import TenantReferenceDataService from '@/services/tenant-reference-data-service';
import type {
  CreateCategoryRequest,
  TenantReferenceCategory,
  UpdateCategoryRequest,
} from '@/types/reference-data';
import { ConfirmModal } from '@/components';
import { FormSkeleton } from '@/components/ui/Skeleton';

interface Props {
  onCategoryCreated?: () => void;
  onCancel?: () => void;
  initialExpanded?: boolean;
  categoryId?: number;
  // editCategory?: TenantReferenceCategory;
  isEditMode?: boolean;
  isViewMode?: boolean;
  isCopyMode?: boolean;
}

interface ValidationErrors {
  fieldKey?: string;
  fieldName?: string;
  description?: string;
  fieldType?: string;
  metadata?: string;
}

interface CategoryFormData {
  fieldKey: string;
  fieldNames: Array<{
    fieldName: string;
    languageCode: string;
  }>;
  description: string;
  hierarchical: boolean;
  active: boolean;
  fieldType: string;
  metadata: Array<{
    fieldValue: string;
    uiLabels: Array<{
      uiLabel: string;
      languageCode: string;
    }>;
    sortOrder: number;
    active: boolean;
  }>;
  // metadata: any;
}

// Initial form state
const initialFormState: CategoryFormData = {
  fieldKey: '',
  fieldNames: [],
  description: '',
  hierarchical: false,
  active: true,
  fieldType: '',
  metadata: [],
};

export function CategoryCreationForm({
  onCategoryCreated,
  onCancel,
  initialExpanded,
  categoryId,
  isEditMode,
  isViewMode,
  isCopyMode,
}: Props) {
  const { t } = useTranslation('forms');
  const [isExpanded, setIsExpanded] = useState(!!initialExpanded);
  const [formLoading, setFormLoading] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [form, setForm] = useState<CategoryFormData>(initialFormState);
  const [isMetadataEditorOpen, setIsMetadataEditorOpen] = useState(false);
  const [metadataEditorError, setMetadataEditorError] = useState<string | null>(
    null
  );
  const [initialFieldType, setInitialFieldType] = useState<string>('');
  const [initialFieldNames, setInitialFieldNames] = useState<
    Array<{ fieldName: string; languageCode: string }>
  >([]);
  const [initialMetadata, setInitialMetadata] = useState<any[]>([]);
  const [isVersioningModalOpen, setIsVersioningModalOpen] = useState(false);
  const [editCategoryData, setEditCategoryData] =
    useState<TenantReferenceCategory | null>(null);
  const [isEditDataReady, setIsEditDataReady] = useState(false);

  const [fieldTypes, setFieldTypes] = useState<
    { key: string; value: string; dataItem: boolean }[]
  >([]);
  const { success, error } = useToast();
  const user = useAuthStore((state) => state.user);
  const storeLanguage = useLanguageStore((state) => state.language);
  const [selectedLanguage, setSelectedLanguage] = useState(
    storeLanguage || user?.languages?.[0]?.code || 'en'
  );
  // Delete user state
  const [isDeletingUser, setIsDeletingUser] = useState(false);
  const [userToDelete, setUserToDelete] = useState<any>(null);

  // Set tenant ID for API calls on refresh scenario
  useEffect(() => {
    if (user) {
      TenantReferenceDataService.setTenantId(user?.tenantId ?? 0);
    }
  }, [user]);

  useEffect(() => {
    if (storeLanguage) {
      setSelectedLanguage(storeLanguage);
    }
  }, [storeLanguage]);

  // Fetch edit category data when in edit/copy mode
  useEffect(() => {
    if (!categoryId) {
      setIsEditDataReady(true);
      return;
    }

    const fetchEditCategoryData = async () => {
      try {
        const data =
          await TenantReferenceDataService.getCategoryViewById(categoryId);
        setEditCategoryData(data);
      } catch (err) {
        error('Failed to load Field Data', (err as any).message || t('error.genericFieldError'));
        onCancel?.();

      }
      finally {
        setIsEditDataReady(true);
      }
    };

    fetchEditCategoryData();
  }, [categoryId]);


  // Dynamic Field language removal condfirmation popup stats
  const [languageToRemove, setLanguageToRemove] = useState<string | null>(null);

  // Helper to get field name for current language
  const getCurrentFieldName = (languageCode: string): string => {
    const fieldNameObj = form.fieldNames.find(
      (fn) => fn.languageCode === languageCode
    );
    return fieldNameObj?.fieldName || '';
  };

  // Helper to update field name for current language
  const updateFieldName = (languageCode: string, value: string) => {
    setForm((prev) => {
      const otherFieldNames = prev.fieldNames.filter(
        (fn) => fn.languageCode !== languageCode
      );
      if (value.trim()) {
        return {
          ...prev,
          fieldNames: [
            ...otherFieldNames,
            { fieldName: value.trim(), languageCode },
          ],
        };
      } else {
        return {
          ...prev,
          fieldNames: otherFieldNames,
        };
      }
    });
  };

  // Helper to check if language has data
  const hasLanguageData = (languageCode: string): boolean => {
    return form.fieldNames.some(
      (fn) => fn.languageCode === languageCode && fn.fieldName.trim()
    );
  };

  // Handle language removal
  const handleRemoveLanguage = (languageCode: string) => {
    if (form.metadata.length > 0) {
      setLanguageToRemove(languageCode);
    } else {
      performLanguageRemoval(languageCode);
    }
  };

  const performLanguageRemoval = (languageCode: string) => {
    // Update the form first
    setForm((prev) => ({
      ...prev,
      fieldNames: prev.fieldNames.filter(
        (fn) => fn.languageCode !== languageCode
      ),
      metadata: prev.metadata.map((item: any) => ({
        ...item,
        uiLabels: item.uiLabels.filter(
          (label: any) => label.languageCode !== languageCode
        ),
      })),
    }));

    // If we're removing the currently selected language, switch to another one
    if (selectedLanguage === languageCode) {
      const remainingLanguages = form.fieldNames
        .filter((fn) => fn.languageCode !== languageCode && fn.fieldName.trim())
        .map((fn) => fn.languageCode);

      if (remainingLanguages.length > 0) {
        setSelectedLanguage(remainingLanguages[0]);
      } else {
        const fallbackLanguage =
          user?.languages?.find((lang: any) => lang.code !== languageCode)
            ?.code || 'en';
        setSelectedLanguage(fallbackLanguage);
      }
    }

    setLanguageToRemove(null);
  };

  // Initialize form with edit data or reset when collapsed
  useEffect(() => {
    if ((isEditMode || isViewMode || isCopyMode) && editCategoryData) {
      const categoryToUse = editCategoryData;
      if (!categoryToUse) return;

      // Transform metadata to new structure
      const metadata = (categoryToUse.referenceData || []).map((item: any) => ({
        fieldValue: item.itemKey,
        uiLabels: (item.uiLabels || []).map((label: any) => ({
          uiLabel: label.uiLabel,
          languageCode: label.languageCode,
        })),
        sortOrder: item.sortOrder,
        active: item.active,
      }));

      // Transform field names - if no multi-language data, create from existing fields
      let fieldNames = [];
      if (categoryToUse.fieldNames && categoryToUse.fieldNames.length > 0) {
        fieldNames = categoryToUse.fieldNames.map((name: any) => ({
          fieldName: name.fieldName,
          languageCode: name.languageCode,
        }));
      } else {
        // Fallback for existing data without multi-language support
        fieldNames = [
          {
            fieldName: categoryToUse.categoryName || '',
            languageCode: user?.languages?.[0]?.code || 'en',
          },
        ];
      }

      if (isEditMode && !isCopyMode) {
        setInitialFieldType(categoryToUse.fieldType || 'Input Field');
        setInitialFieldNames(fieldNames);
        setInitialMetadata(metadata);
      }

      setForm({
        fieldKey: isCopyMode ? '' : categoryToUse.categoryKey || '',
        fieldNames: fieldNames,
        description: categoryToUse.description || '',
        hierarchical: !!categoryToUse.hierarchical,
        active: !!categoryToUse.active,
        fieldType: categoryToUse.fieldType || 'Input Field',
        metadata: metadata,
      });

      if (metadata.length > 0) {
        setIsMetadataEditorOpen(true);
      }
    }
  }, [isEditMode, isViewMode, isCopyMode, editCategoryData, user]);

  useEffect(() => {
    const fetchFieldTypes = async () => {
      // Guard against tenantId not being set yet
      if (!user) return;

      try {
        const response = await TenantReferenceDataService.getFieldTypes();
        setFieldTypes(response || []);
      } catch (err) {
        error('Error', 'Failed to load field types.');
      }
    };

    if (isExpanded && fieldTypes.length === 0) {
    fetchFieldTypes();
    }
  }, [isExpanded, error,fieldTypes]);

  useEffect(() => {
    if (metadataEditorError) {
      setErrors((prev) => ({ ...prev, metadata: undefined }));
    }
  }, [metadataEditorError]);

  const isFormValid = useMemo(() => {
    // Category Key validation
    if (!form.fieldKey.trim() || form.fieldKey.length > 50 || !/^[A-Z][A-Z0-9_]*$/.test(form.fieldKey)) {
      return false;
    }

    // Field Names validation - at least one required
    const validFieldNames = form.fieldNames.filter((fn) => fn.fieldName.trim());
    if (validFieldNames.length === 0) {
      return false;
    }

    // Field Type validation
    if (!form.fieldType) {
      return false;
    }

    // Metadata validation
    const shouldShowMetadataEditor = fieldTypes.find(
      (type) => type.value === form.fieldType
    )?.dataItem;

    if (shouldShowMetadataEditor) {
      if (form.metadata.length === 0) {
        return false;
      }

      const usedLanguages = form.fieldNames
        .filter((fn) => fn.fieldName.trim())
        .map((fn) => fn.languageCode);

      const hasIncompleteLanguageData = form.metadata.some((item: any) => {
        const itemLanguages = item.uiLabels.map(
          (label: any) => label.languageCode
        );
        return usedLanguages.some((lang) => !itemLanguages.includes(lang));
      });

      if (hasIncompleteLanguageData) {
        return false;
      }
    }

    if (form.description && form.description.length > 1000) {
      return false;
    }

    return true;
  }, [form, fieldTypes]);

  // Form validation
  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = {};

    // Category Key validation
    if (!form.fieldKey.trim()) {
      newErrors.fieldKey = t('validation.fieldKeyRequired');
    } else if (form.fieldKey.length > 50) {
      newErrors.fieldKey = t('validation.fieldKeyLength');
    } else if (!/^[A-Z][A-Z0-9_]*$/.test(form.fieldKey)) {
      newErrors.fieldKey = t('validation.fieldKeyPattern');
    }

    // Field Names validation - at least one required
    const validFieldNames = form.fieldNames.filter((fn) => fn.fieldName.trim());
    if (validFieldNames.length === 0) {
      newErrors.fieldName = t('validation.atLeastOneFieldNameRequired');
    }

    // Field Type validation
    if (!form.fieldType) {
      newErrors.fieldType = t('validation.fieldTypeRequired');
    }

    // Metadata validation with multi-language support
    const shouldShowMetadataEditor = fieldTypes.find(
      (type) => type.value === form.fieldType
    )?.dataItem;
    if (shouldShowMetadataEditor) {
      const usedLanguages = form.fieldNames
        .filter((fn) => fn.fieldName.trim())
        .map((fn) => fn.languageCode);

      if (form.metadata.length === 0) {
        newErrors.metadata = t('validation.metadataRequired');
        setIsMetadataEditorOpen(true);
      } else {
        // Check if all data items have labels for all used languages
        const hasIncompleteLanguageData = form.metadata.some((item: any) => {
          const itemLanguages = item.uiLabels.map(
            (label: any) => label.languageCode
          );
          return usedLanguages.some((lang) => !itemLanguages.includes(lang));
        });

        if (hasIncompleteLanguageData) {
          newErrors.metadata = t('validation.metadataLanguagesIncomplete');
          setIsMetadataEditorOpen(true);
        }
      }
    }

    // Description validation
    if (form.description && form.description.length > 1000) {
      newErrors.description = t('validation.descriptionLength');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form, fieldTypes, setIsMetadataEditorOpen, t]);

  const hasSensitiveChanges = () => {
    const sortByName = (
      a: { fieldName: string; languageCode: string },
      b: { fieldName: string; languageCode: string }
    ) => a.languageCode.localeCompare(b.languageCode);
    const currentFieldNames = [...form.fieldNames].sort(sortByName);
    const originalFieldNames = [...initialFieldNames].sort(sortByName);

    const fieldNamesChanged =
      JSON.stringify(currentFieldNames) !== JSON.stringify(originalFieldNames);
    const fieldTypeChanged = form.fieldType !== initialFieldType;
    const metadataChanged =
      JSON.stringify(form.metadata) !== JSON.stringify(initialMetadata);
    return fieldNamesChanged || fieldTypeChanged || metadataChanged;
  };

  const handleUpdateClick = () => {
    if (isEditMode && !isCopyMode && hasSensitiveChanges()) {
      setIsVersioningModalOpen(true);
    } else {
      handleSubmit({ newVersion: false });
    }
  };

  // Handle form field changes
  const handleChange = useCallback(
    (field: string, value: any) => {
      setForm((prev) => ({ ...prev, [field]: value }));
      // Clear error when field is updated
      if (errors[field as keyof ValidationErrors]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    },
    [errors]
  );

  // Handle form submission
  const handleSubmit = useCallback(
    async (options?: { newVersion: boolean }) => {
      if (!validateForm()) return;

      if (!user) {
        error('Error', 'User not authenticated');
        return;
      }

      setFormLoading(true);
      try {
        const shouldIncludeMetadata = fieldTypes.find(
          (type) => type.value === form.fieldType
        )?.dataItem;
        const validFieldNames = form.fieldNames.filter((fn) =>
          fn.fieldName.trim()
        );

        if (isEditMode && !isCopyMode && editCategoryData) {
          const payload = {
            fieldKey: form.fieldKey.trim(),
            fieldNames: validFieldNames,
            description: form.description.trim() || undefined,
            active: form.active,
            fieldType: form.fieldType,
            sortOrder: 1,
            dataItems: shouldIncludeMetadata ? form.metadata : undefined,
            newVersion: options?.newVersion || false,
          };
          await TenantReferenceDataService.updateCategory(
            editCategoryData.id,
            payload
          );
          setEditCategoryData(null);
          success(t('success.title'), t('success.fieldUpdated'));
        } else {
          const payload = {
            fieldKey: form.fieldKey.trim(),
            fieldNames: validFieldNames,
            description: form.description.trim() || undefined,
            active: form.active,
            fieldType: form.fieldType,
            sortOrder: 1,
            dataItems: shouldIncludeMetadata ? form.metadata : undefined,
          };
          await TenantReferenceDataService.createCategory(payload as any);
          setEditCategoryData(null);
          success(t('success.title'), t('success.fieldCreated'));
        }
        // setIsExpanded(false);
        onCategoryCreated?.();
        setEditCategoryData(null);
      } catch (err: any) {
        error(
          isEditMode && !isCopyMode
            ? t('error.failedToUpdateField')
            : t('error.failedToCreateField'),
          err.message || t('error.genericFieldError')
        );
      } finally {
        setFormLoading(false);
      }
    },
    [
      form,
      validateForm,
      onCategoryCreated,
      success,
      error,
      user,
      isEditMode,
      isCopyMode,
      editCategoryData,
      fieldTypes,
      t,
    ]
  );

  const getDisplayLanguages = () => {
    let displayLanguages = user?.languages || [];
    if (isEditMode || isViewMode) {             // Merge user languages with form languages
      const formLangCodes = form.fieldNames.map((f) => f.languageCode);
      const userLangCodes = user?.languages?.map((l: any) => l.code) || [];
    const allCodes = [
      ...userLangCodes,
      ...formLangCodes.filter(code => !userLangCodes.includes(code))
    ];

    displayLanguages = allCodes
      .filter((code, index) => allCodes.indexOf(code) === index) // Remove duplicates
      .map((code) => {
        return user?.languages?.find((l: any) => l.code === code) || { code };
      });
    }
    return displayLanguages;
  };
  // Memoized list of languages that should appear in the MetadataEditor child component.Shows ONLY languages where user has typed a field name
  const fieldNamesLanguages = useMemo(() => {
    const userLangCodes = user?.languages?.map((l: any) => l.code) || [];
    const formLangCodesWithData = form.fieldNames
      .filter((fn) => fn.fieldName.trim())
      .map((fn) => fn.languageCode);
    
    // Return user languages that exist in form, in user's preferred order
    return userLangCodes.filter((code: any) => formLangCodesWithData.includes(code));
  }, [
    // Only recalculate when language codes with data actually change
    form.fieldNames
      .filter((fn) => fn.fieldName.trim())
      .map((fn) => fn.languageCode)
      .sort()
      .join(','),
    user?.languages?.map((l: any) => l.code).join(',')
  ]);

  return (
    <div className="w-full">
      {/* Back Button */}
      {/* <div className="flex justify-end">
        <Button
          variant="ghost"
          onClick={() => {
            setIsExpanded(!isExpanded);
            onCategoryCreated?.();
          }}
          className="group p-0 h-auto hover:bg-transparent"
        >
          <div className="flex items-center gap-1">
            <GradientArrowLeft className="h-6 w-6" />
            <span className="text-sm font-medium bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent group-hover:from-blue-600 group-hover:to-purple-700 transition-colors">
              {t('label.back')}
            </span>
          </div>
        </Button>
      </div> */}

      {isEditMode && !isEditDataReady && (
        <div className="space-y-4">
          <FormSkeleton />
        </div>
      )}

      {/* Expandable Form with smooth transition */}
      <div
        className={cn(
          'overflow-hidden transition-all duration-500 ease-in-out',
          (isExpanded && (!isEditMode || isEditDataReady)) ? 'mt-4 max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'
        )}
      >
        <Card className="dark:shadow-md-dark dark:hover:shadow-md-dark w-full origin-center transform shadow-md transition-shadow duration-300 animate-in fade-in-90 zoom-in-95 hover:shadow-md">
          <CardHeader className="border-b pb-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <CardTitle className="text-xl font-semibold">
                  {isViewMode
                    ? t('label.viewFieldDetails')
                    : isCopyMode
                      ? t('label.copyField')
                      : isEditMode
                        ? t('label.editFieldDetails')
                        : t('label.createNewField')}
                </CardTitle>
                {(isEditMode || isViewMode) &&
                  (editCategoryData as any)?.version && (
                    <Badge variant="outline" className="font-mono text-sm">
                      v{(editCategoryData as any).version}
                    </Badge>
                  )}
                {isViewMode && (
                  <Badge
                    variant={form.active ? 'default' : 'secondary'}
                    className={cn(
                      'font-normal',
                      form.active
                        ? 'border-green-200 bg-green-100 text-green-800 dark:border-green-800 dark:bg-green-900/20 dark:text-green-400'
                        : 'border-gray-200 bg-gray-100 text-gray-800 dark:border-gray-700 dark:bg-gray-400 dark:text-gray-300'
                    )}
                  >
                    {form.active ? t('label.active') : t('label.inactive')}
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            {/* Category Key and Name - Inline Layout */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto_1fr]">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  {t('label.fieldKey')} {isEditMode && !isCopyMode ? '' : '*'}
                </label>
                <Input
                  placeholder={t('placeholder.fieldKey')}
                  value={form.fieldKey}
                  onChange={(e) =>
                    handleChange('fieldKey', e.target.value.toUpperCase())
                  }
                  className={cn(
                    errors.fieldKey && 'border-destructive',
                    isEditMode &&
                    !isCopyMode &&
                    'cursor-not-allowed bg-muted opacity-60'
                  )}
                  maxLength={50}
                  disabled={(isEditMode && !isCopyMode) || isViewMode}
                />
                {!(isEditMode && !isCopyMode) && (
                  <p className="mt-1 text-xs italic text-gray-400">
                    {t('placeholder.fieldKeyHint')}
                  </p>
                )}
                {errors.fieldKey && (
                  <p className="mt-1 text-sm text-destructive">
                    {errors.fieldKey}
                  </p>
                )}
              </div>

              <div className="flex flex-col justify-start">
                <label className="mb-1 block text-sm font-medium">
                  {t('label.languages')}
                </label>
                <div className="items-self-start mt-2 flex gap-2">
                  {getDisplayLanguages().map((lang: any) => {
                    const hasData = hasLanguageData(lang.code);
                    return (
                      <div key={lang.code} className="group relative">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setSelectedLanguage(lang.code)}
                          className={cn(
                            'relative h-8 w-[40px] justify-center rounded-xl px-0 py-0 text-xs',
                            selectedLanguage === lang.code
                              ? 'border-transparent bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                              : 'border-gray-300 text-gray-500'
                          )}
                        >
                          {lang.code.toUpperCase()}
                          {hasData && (
                            <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-green-500"></span>
                          )}
                        </Button>
                        {hasData && !isViewMode && (
                          <button
                            type="button"
                            onClick={() => handleRemoveLanguage(lang.code)}
                            className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  {t('label.fieldName')} *
                </label>
                <Input
                  placeholder={t('placeholder.fieldName')}
                  value={getCurrentFieldName(selectedLanguage)}
                  onChange={(e) =>
                    updateFieldName(selectedLanguage, e.target.value)
                  }
                  className={cn(errors.fieldName && 'border-destructive')}
                  maxLength={200}
                  disabled={isViewMode}
                />
                {errors.fieldName && (
                  <p className="mt-1 text-sm text-destructive">
                    {errors.fieldName}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-8 pb-3 pt-4">
              {/* Status Toggle */}
              {!isViewMode && (
                <div className="flex items-center space-x-3">
                  <label
                    htmlFor="active"
                    className="cursor-pointer text-sm font-medium"
                  >
                    {t('label.status')}
                  </label>
                  <div className="relative">
                    <input
                      type="checkbox"
                      id="active"
                      checked={form.active}
                      onChange={(e) => handleChange('active', e.target.checked)}
                      className="sr-only"
                    />
                    <label
                      htmlFor="active"
                      className={cn(
                        'flex h-6 w-12 cursor-pointer items-center justify-center rounded-full transition-colors',
                        form.active ? 'bg-blue-500' : 'bg-gray-300'
                      )}
                    >
                      <span
                        className={cn(
                          'h-5 w-5 transform rounded-full bg-white shadow-md transition-transform',
                          form.active ? 'translate-x-3' : '-translate-x-3'
                        )}
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Field Type Dropdown */}
            <div>
              <label className="mb-1 block text-sm font-medium">
                {t('label.fieldType')} *
              </label>
              {isViewMode ? (
                <Input
                  value={
                    fieldTypes.find((type) => type.value === form.fieldType)
                      ?.key || form.fieldType
                  }
                  disabled
                />
              ) : (
                <SearchableSelect
                  value={form.fieldType}
                  onChange={(value) => handleChange('fieldType', value)}
                  options={fieldTypes
                    .map((type) => ({
                      value: type.value,
                      label: type.key,
                    }))
                  }
                  placeholder={t('placeholder.selectFieldType')}
                  searchPlaceholder={t('placeholder.searchFieldTypes', 'Search field types...')}
                  emptyText={t('emptyText.noFieldTypesFound', 'No field types found.')}
                />
              )}
              {errors.fieldType && (
                <p className="mt-1 text-sm text-destructive">
                  {errors.fieldType}
                </p>
              )}
            </div>

            {/* Metadata Editor for Dropdown field type or existing data */}
            {(fieldTypes.find((type) => type.value === form.fieldType)
              ?.dataItem ||
              ((isEditMode || isViewMode) && form.metadata.length > 0)) && (
                <div className="space-y-2">
                  {!isViewMode && (
                    <div className="flex justify-end">
                      {isMetadataEditorOpen ? (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setIsMetadataEditorOpen(false)}
                          className="group"
                        >
                          <ChevronUp className="h-5 w-5 text-blue-500 transition-colors group-hover:text-purple-600" />
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          onClick={() => setIsMetadataEditorOpen(true)}
                          className="group"
                        >
                          <div className="flex items-center gap-1">
                            <Plus className="h-4 w-4 text-blue-500 transition-colors group-hover:text-purple-600" />
                            <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-sm font-medium text-transparent transition-colors group-hover:from-blue-600 group-hover:to-purple-700">
                              {t('label.dataItem')}
                            </span>
                          </div>
                        </Button>
                      )}
                    </div>
                  )}
                  {isMetadataEditorOpen && (
                    <Card>
                      <CardContent className="pt-6">
                        <MetadataEditor
                          metadata={form.metadata}
                          onChange={(newMetadata: any) =>
                            handleChange('metadata', newMetadata)
                          }
                          isViewMode={isViewMode}
                          onError={setMetadataEditorError}
                          languages={user?.languages || []}
                          fieldNamesLanguages={fieldNamesLanguages}
                        />
                      </CardContent>
                      {errors.metadata && (
                        <div className="mx-6 mb-4 rounded-md border border-red-200 bg-red-50 p-3">
                          <p className="text-center text-sm text-red-600">
                            {errors.metadata}
                          </p>
                        </div>
                      )}
                    </Card>
                  )}
                </div>
              )}

            {/* Description */}
            <div>
              <label className="mb-2 block text-sm font-medium">
                {t('label.description')}
              </label>
              <textarea
                placeholder={t('placeholder.description')}
                value={form.description}
                onChange={(e) => handleChange('description', e.target.value)}
                disabled={isViewMode}
                className={cn(
                  'focus:border-primary-500 focus:ring-primary-500 min-h-[80px] w-full resize-none rounded-md border border-input bg-gray-50 px-3 py-2 text-sm ring-offset-background placeholder:text-gray-500 focus:ring-2 focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-900 dark:placeholder:text-gray-400',
                  errors.description && 'border-destructive'
                )}
              />
              {errors.description && (
                <p className="mt-1 text-sm text-destructive">
                  {errors.description}
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-6">
              <Button
                variant="outline"
                onClick={() => {
                  // setIsExpanded(false);
                  onCancel?.();
                }}
                disabled={formLoading}
                className="px-6"
              >
                {isViewMode ? t('label.close') : t('label.cancel')}
              </Button>
              {!isViewMode && (
                <Button
                  onClick={
                    isEditMode && !isCopyMode
                      ? handleUpdateClick
                      : () => handleSubmit()
                  }
                  disabled={formLoading || !isFormValid}
                  className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 font-semibold text-white shadow-md transition-all duration-300 hover:from-blue-600 hover:to-purple-700 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-1">
                    {formLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    {formLoading
                      ? isEditMode
                        ? t('label.updating')
                        : t('label.creating')
                      : isEditMode && !isCopyMode
                        ? t('label.updateField')
                        : t('label.createField')}
                  </div>{' '}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      {/* Language Removal Confirmation Modal */}
      <ConfirmModal
        isOpen={!!languageToRemove}
        onClose={() => setLanguageToRemove(null)}
        onConfirm={() => {
          if (languageToRemove) {
            performLanguageRemoval(languageToRemove);
          }
        }}
        title={`Remove ${languageToRemove?.toUpperCase()} Language?`}
        message={`Removing ${languageToRemove?.toUpperCase()} will also remove all ${languageToRemove?.toUpperCase()} labels from data items. This action cannot be undone.`}
        confirmText="Remove"
        cancelText="Cancel"
        isLoading={false}
        variant="danger"
      />
      <ConfirmModal
        isOpen={isVersioningModalOpen}
        onClose={() => setIsVersioningModalOpen(false)}
        onConfirm={() => {
          setIsVersioningModalOpen(false);
          handleSubmit({ newVersion: true });
        }}
        title="Create New Version?"
        message="Updating field name or field type will archive the current category and create a new version. Do you want to update?"
        confirmText="Update"
        cancelText="Cancel"
        isLoading={formLoading}
        variant="warning"
      />
    </div>
  );
}
