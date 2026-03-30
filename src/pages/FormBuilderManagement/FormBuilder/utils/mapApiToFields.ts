import type { FormBuilderField, FieldProperty } from '@/types/form-builder';

/**
 * Maps API field data back to FormBuilderField structure
 */
export const mapApiToFields = (apiFields: any[]): FormBuilderField[] => {
  return apiFields.map((apiField, index) => {
    const properties: FieldProperty[] = apiField.properties || [];
    
    // Helper to find and parse property values
    const getPropValue = (key: string) => {
      const prop = properties.find((p: FieldProperty) => p.key === key);
      if (!prop) return undefined;
      
      const val = prop.value;
      
      // Handle stringified booleans and numbers often seen in API responses
      if (val === 'true') return true;
      if (val === 'false') return false;
      if (val === 'null') return null;
      if (prop.type === 'number' && typeof val === 'string') return Number(val);
      
      return val;
    };

    const field: FormBuilderField = {
      id: apiField.fieldsId || `${Date.now()}-${index}`,
      fieldsId: apiField.fieldsId,
      configId: apiField.fieldsId,
      type: apiField.type,
      label: getPropValue('fieldLabel') || '',
      placeholder: getPropValue('placeholder') || '',
      helpText: getPropValue('helpText') || null,
      required: getPropValue('required') || false,
      readOnly: getPropValue('readOnly') || false,
      hidden: getPropValue('hidden') || false,
      linkUrl: getPropValue('fieldUrl') || '',
      isSelected: false,
      options: getPropValue('options') || [],
      enableValidation: getPropValue('enableValidation') || false,
      minLength: getPropValue('minLength'),
      maxLength: getPropValue('maxLength'),
      defaultValue: getPropValue('defaultValue'),
      layout: {
        width: getPropValue('fieldWidth') === 'HALF' ? '50%' : '100%'
      },
      properties: properties // Store original properties for reuse in PropertiesPanel
    };

    return field;
  });
};
