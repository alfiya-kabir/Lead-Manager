import { useState, useEffect, useRef } from 'react';
import { useToast } from '@/contexts/ToastContext';
import { useAuthStore } from '@/store';
import { TemplateManagementService } from '@/services/template-management-service';

export const useTemplate = (
  isExpanded: boolean,
  isEditMode?: boolean,
  isViewMode?: boolean,
  isCopyMode?: boolean,
  templateId?: number
) => {
  const [isLoading, setIsLoading] = useState(false);
  const [editTemplate, setEditTemplate] = useState<any | null>(null);
  // State for available dynamic field types (Category Keys)
  const [availableFields, setAvailableFields] = useState<any[]>([]);
  // State for system/static fields (Basic Information)
  const [staticFields, setStaticFields] = useState<any[]>([]);
  const [additionalFields, setAdditionalFields] = useState<any[]>([]);

  const { error } = useToast();
  const { user } = useAuthStore();

  const hasFetchedData = useRef(false);

  useEffect(() => {
    if (!isExpanded) {
      hasFetchedData.current = false;
      setEditTemplate(null);
      return;
    }

    if (hasFetchedData.current) return;

    const fetchData = async () => {
      setIsLoading(true);
      try {
        const tenantId = user?.tenantId || 0;
        TemplateManagementService.setTenantId(tenantId);

        // Optimization: Category keys (available dynamic types) are only needed for selection (Create/Edit/Copy)
        const categoryKeysPromise = !isViewMode
          ? TemplateManagementService.getTemplateCategoryKeys()
          : Promise.resolve([]);

        // Optimization: In Edit/View/Copy modes, static fields are inside the template data (default: true)
        const isCreateMode = !isEditMode && !isViewMode && !isCopyMode;
        const staticFieldsPromise = isCreateMode
          ? TemplateManagementService.getStaticFields()
          : Promise.resolve([]);

        let templatePromise: Promise<any | null> = Promise.resolve(null);
        if ((isEditMode || isViewMode || isCopyMode) && templateId) {
          templatePromise =
            TemplateManagementService.getTemplateById(templateId);
        }

        const [categoryKeysData, staticFieldsData, templateData] = await Promise.all([
          categoryKeysPromise,
          staticFieldsPromise,
          templatePromise,
        ]);

        setAvailableFields(categoryKeysData || []);

        if (templateData) {
          setEditTemplate(templateData);
          // Extract dynamic fields (both basic/static and additional)
          const fields = templateData.dynamicField || templateData.dynamicFields || [];

          if (fields.length > 0) {
            // Static fields have default: true (could be boolean, string, or number)
            const extractedStaticFields = fields
              .filter((f: any) => String(f.default) === 'true' || f.default === true || f.default === 1)
              .sort((a: any, b: any) => (a.sortOrder || 0) - (b.sortOrder || 0));
            setStaticFields(extractedStaticFields);

            // Additional fields have default: false
            const extractedAdditionalFields = fields
              .filter((f: any) => String(f.default) === 'false' || f.default === false || f.default === 0)
              .sort((a: any, b: any) => (a.sortOrder || 0) - (b.sortOrder || 0));
            setAdditionalFields(extractedAdditionalFields);
          }
        } else {
          setStaticFields(staticFieldsData || []);
        }
        hasFetchedData.current = true;
      } catch (err: any) {
        error('Error', err.message || 'Failed to load template data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [isExpanded, isEditMode, isViewMode, isCopyMode, templateId, user, error]);

  return { isLoading, editTemplate, availableFields, staticFields, additionalFields };
};
