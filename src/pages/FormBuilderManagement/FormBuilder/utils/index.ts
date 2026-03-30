import type { FieldCategory, FormBuilderField, FieldProperty } from '@/types/form-builder';


// Utility function to sort field categories based on a predefined order
export const sortFieldCategories = (categories: FieldCategory[]): FieldCategory[] => {
  const categoryOrder = [
    'basic',
    'selection', 
    'advanced',
    'layout',
    'security'
  ];

  return [...categories].sort((a, b) => {
    const indexA = categoryOrder.indexOf(a.categoryName);
    const indexB = categoryOrder.indexOf(b.categoryName);
    
    // If category not found in order list, push it to the end
    if (indexA === -1) return 1;
    if (indexB === -1) return -1;
    
    return indexA - indexB;
  });
};

/**
 * Merges current field values with the property schema from the API/Cache.
 * This utility is the key: it takes the blueprint's structure but overwrites every value with the latest data from the React state. mergeFieldProperties(blueprint, state)
 */
export const mergeFieldProperties = (baseProps: FieldProperty[], field: FormBuilderField): FieldProperty[] => {
  const mapping: Record<string, keyof FormBuilderField> = {
    'fieldLabel': 'label',
    'placeholder': 'placeholder',
    'helpText': 'helpText',
    'required': 'required',
    'readOnly': 'readOnly' as any,
    'hidden': 'hidden' as any,
    'fieldUrl': 'linkUrl' as any,
    'options': 'options',
    'enableValidation': 'enableValidation',
    'minLength': 'minLength',
    'maxLength': 'maxLength',
    'defaultValue': 'defaultValue',
  };

  return baseProps.map(prop => {
    let value = prop.value;

    // Special case for layout properties like fieldWidth which are nested in the field state
    if (prop.key === 'fieldWidth') {
      value = field.layout?.width === '50%' ? 'HALF' : 'FULL';
    } else {
      const fieldKey = mapping[prop.key];

      if (fieldKey && (field as any)[fieldKey] !== undefined) {
        value = (field as any)[fieldKey];
      } else if ((field as any)[prop.key] !== undefined) {
        // Direct mapping for generic properties if no explicit mapping exists
        value = (field as any)[prop.key];
      }
    }
    
    return { ...prop, value };
  });
};

/**
 * Filters properties based on their 'dependsOn' requirement.
 * A property is shown only if its 'dependsOn' property exists and has a truthy value.
 */
export const filterVisibleProperties = (properties: FieldProperty[]): FieldProperty[] => {
  const readOnlyProp = properties.find(p => p.key === 'readOnly');
  const hiddenProp = properties.find(p => p.key === 'hidden');

  const isReadOnly = readOnlyProp ? !!readOnlyProp.value : false;
  const isHidden = hiddenProp ? !!hiddenProp.value : false;

  const disableValidation = isReadOnly || isHidden;

  return properties.filter(prop => {
    // Hide validation properties if readOnly and hidden is true
    if (disableValidation && (prop.key === 'enableValidation' || prop.key === 'minLength' || prop.key === 'maxLength')) {
      return false;
    }

    if (!prop.dependsOn) return true;
    
    // Generic Multi-Dependency Logic (e.g., "readOnly,hidden")
    // Split by comma and return true if ANY dependency is truthy (OR logic)
    const dependencyKeys = prop.dependsOn.split(',');
    const isVisible = dependencyKeys.some(depKey => {
      const dependency = properties.find(p => p.key === depKey);
      
      // If the dependency itself should be hidden (like enableValidation in readOnly mode), 
      // treat it as false for its children
      if (isReadOnly && depKey === 'enableValidation') return false;
      
      return dependency ? !!dependency.value : false;
    });

    return isVisible;
  });
};

/**
 * Generates a label for a duplicated field.
 * Handles incrementing copy numbers: "Field" -> "Field (Copy)" -> "Field (Copy2)" -> "Field (Copy3)"
 */
export const generateDuplicateFieldLabel = (originalLabel: string): string => {
  const copyMatch = originalLabel.match(/^(.*)\s\(Copy(\d*)\)$/);
  let baseLabel: string;
  let copyCount: number;

  if (copyMatch) {
    // Already a copy, extract base label and increment count
    baseLabel = copyMatch[1];
    copyCount = copyMatch[2] ? parseInt(copyMatch[2], 10) + 1 : 2;
  } else {
    // First copy, use current label as base
    baseLabel = originalLabel;
    copyCount = 1;
  }

  return copyCount === 1 ? `${baseLabel} (Copy)` : `${baseLabel} (Copy${copyCount})`;
};
