import React, { useState, useEffect, useCallback } from 'react';
import debounce from 'lodash/debounce';
import { Separator } from '@/components/ui/Separator';
import type { FormBuilderField, FieldProperty } from '@/types/form-builder';
import { ColorPicker } from '@/components/ui/ColorPicker';
import { FormBuilderService } from '@/services/form-builder-service';
import { Skeleton } from '@/components/ui/Skeleton';
import { FieldControl } from './FieldControl';
import { mergeFieldProperties, filterVisibleProperties } from '../utils';
import { LucideLayoutPanelLeft, Inbox, CircleAlert } from 'lucide-react';
import ErrorBanner from '@/components/common/ErrorBanner';
import CollapsibleCard from '@/components/ui/CollapsibleCard';
import { Card } from '@/components';

interface PropertiesPanelProps {
  field?: FormBuilderField;
  onUpdate: (id: string | number, updates: Partial<FormBuilderField>) => void;
  formStyles?: { backgroundColor: string; textPrimaryColor: string; textSecondaryColor: string; buttonBgColor?: string };
  onFormUpdate?: (updates: { backgroundColor?: string; textPrimaryColor?: string; textSecondaryColor?: string; buttonBgColor?: string }) => void;
}
// Properties are now cached in FormBuilderService to be shared with the main index.tsx for payload generation.

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({ 
  field, 
  onUpdate,
  formStyles,
  onFormUpdate
}) => {
  const [properties, setProperties] = useState<FieldProperty[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debouncedOnUpdate = useCallback(
    debounce((id: string | number, updates: Partial<FormBuilderField>) => {
      onUpdate(id, updates);
    }, 300),
    [onUpdate]
  );

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      debouncedOnUpdate.cancel();
    };
  }, [debouncedOnUpdate]);

  useEffect(() => {
    const fetchProperties = async () => {
      const targetId = field?.configId || field?.id;
      if (!targetId || !field) return;
      
      let baseProps: FieldProperty[] = [];
      setError(null);

      try {
        if (field.properties && Array.isArray(field.properties)) {
          // Use properties pre-loaded from GET_FIELDS_BY_ID
          baseProps = JSON.parse(JSON.stringify(field.properties));
          // Still cache them so they are available for mergeFieldProperties in index.tsx's generateFormPayload
          FormBuilderService.setCachedProperties(targetId, field.properties);
        } else {
          const cached = FormBuilderService.getCachedProperties(targetId);
          if (cached) {
            // Use cached schema
            baseProps = JSON.parse(JSON.stringify(cached));
          } else {
            setIsLoading(true);
            const props = await FormBuilderService.getFieldProperties(targetId);
            FormBuilderService.setCachedProperties(targetId, props);
            baseProps = JSON.parse(JSON.stringify(props));
          }
        }

        // Merge the actual field values from the form builder state into the schema
        const mergedProps = mergeFieldProperties(baseProps, field);

        // Sort by sortOrder if provided
        setProperties(mergedProps.sort((a, b) => a.sortOrder - b.sortOrder));
      } catch (error) {

        setError('Failed to fetch properties for this field. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProperties();
  }, [field?.id, field?.configId]);

  const handleUpdate = (updates: Partial<FormBuilderField>) => {
    if (!field) return;
    onUpdate(field.id, updates);
  };

  const handlePropertyChange = (key: string, value: any) => {
    if (!field) return;

    // 1. Find property type to determine if we should debounce
    const prop = properties.find(p => p.key === key);
    const isDebouncedType = prop && ['text', 'textarea', 'number'].includes(prop.type);

    // 2. Update local state IMMEDIATELY so the input feels responsive
    setProperties(prev => {
      let next = prev.map(p => p.key === key ? { ...p, value } : p);
      // Auto-disable required if readOnly or hidden is turned on (true)
      if ((key === 'readOnly' || key === 'hidden') && value === true) {
        next = next.map(p => p.key === 'required' ? { ...p, value: false } : p);
      }
      return next;
    });

    // 3. Map API keys to internal FormBuilderField properties
    const mapping: Record<string, (val: any) => Partial<FormBuilderField>> = {
      'fieldLabel': (val) => ({ label: val }),
      'placeholder': (val) => ({ placeholder: val }),
      'helpText': (val) => ({ helpText: val }),
      'required': (val) => ({ required: val }),
      'readOnly': (val) => ({ readOnly: val, ...(val ? { required: false } : {}) } as any),
      'hidden': (val) => ({ hidden: val, ...(val ? { required: false } : {}) } as any),
      'fieldWidth': (val) => ({ layout: { width: val === 'HALF' ? '50%' : '100%' } }),
      'fieldUrl': (val) => ({ linkUrl: val }),
      'options': (val) => ({ options: val }),
      'enableValidation': (val) => ({ enableValidation: val }),
      'minLength': (val) => ({ minLength: Number(val) }),
      'maxLength': (val) => ({ maxLength: Number(val) }),
      'defaultValue': (val) => ({ defaultValue: val }),
    };

    const mapper = mapping[key];
    
    let updatesToApply: Partial<FormBuilderField>;

    if (mapper) {
      let finalValue = value;

        // Validation for minLength/maxLength to ensure minLength <= maxLength
        if (key === 'minLength') {
          const maxProp = properties.find(p => p.key === 'maxLength');
          const maxVal = maxProp ? Number(maxProp.value) : Infinity;
          if (Number(value) > maxVal) {
            finalValue = maxVal;
            // Re-sync local state if we had to clamp the value
            setProperties(prev => prev.map(p => p.key === key ? { ...p, value: finalValue } : p));
          }
        } else if (key === 'maxLength') {
          const minProp = properties.find(p => p.key === 'minLength');
          const minVal = minProp ? Number(minProp.value) : 0;
          if (Number(value) < minVal) {
            finalValue = minVal;
            // Re-sync local state if we had to clamp the value
            setProperties(prev => prev.map(p => p.key === key ? { ...p, value: finalValue } : p));
          }
        }

      updatesToApply = mapper(finalValue);

        // If this property is being enabled (true), sync all its dependents
        if (finalValue === true) {
          properties.forEach(prop => {
            if (prop.dependsOn === key) {
              const depMapper = mapping[prop.key];
              if (depMapper) {
                updatesToApply = { ...updatesToApply, ...depMapper(prop.value) };
              } else {
                updatesToApply = { ...updatesToApply, [prop.key]: prop.value };
              }
            }
          });
        }
      } else {
        updatesToApply = { [key]: value } as any;
      }

    // 4. Selective Debounce: Only for typing-intensive fields
    if (isDebouncedType) {
      debouncedOnUpdate(field.id, updatesToApply);
    } else {
      debouncedOnUpdate.flush();
      onUpdate(field.id, updatesToApply);
    }
  };

  const renderProperty = (prop: FieldProperty) => {
    let displayLabel: React.ReactNode = prop.label;

    const isReadOnly = properties.find(p => p.key === 'readOnly')?.value === true;
    const isHidden = properties.find(p => p.key === 'hidden')?.value === true;

    // Show a red asterisk if the field is Read Only and Default Value is required
    if (prop.key === 'defaultValue' && isReadOnly) {
      displayLabel = (
        <span className="flex items-center gap-1">
          {prop.label}
          <span className="text-red-500 font-bold">*</span>
        </span>
      );
    }

    // Dynamic constraints for validation fields
    const constraints: any = {};
    if (prop.key === 'minLength') {
      const maxProp = properties.find(p => p.key === 'maxLength');
      if (maxProp) constraints.max = maxProp.value;
      constraints.min = 0;
    } else if (prop.key === 'maxLength') {
      const minProp = properties.find(p => p.key === 'minLength');
      if (minProp) constraints.min = minProp.value;
    }

    return (
      <FieldControl
        key={prop.key}
        type={prop.type}
        label={displayLabel}
        value={prop.value}
        infoText={prop.infoText}
        options={prop.options}
        mode="editor"
        disabled={prop.key === 'required' && (isReadOnly || isHidden)}
        {...constraints}
        onChange={(val: any) => {
          // If property is select/radio/checkbox and mode is editor, 
          // 'val' will be the new options array from OptionsEditor
          if (Array.isArray(val)) {
            // Map OptionsEditor options back to backend format if needed
            // For now just update normally as it matches {key, displayName}
            handlePropertyChange(prop.key, val);
          } else {
            handlePropertyChange(prop.key, val);
          }
        }}
      />
    );
  };

  return (
    <div className="h-full border-l border-border  flex flex-col overflow-y-auto bg-background">
      <div className="p-3">
        <CollapsibleCard 
          title="Form Properties" 
          defaultOpen={!field}
          titleClassName="text-base font-semibold text-foreground"
        >
          <div className="space-y-4 pt-4">
            <ColorPicker 
              label="Background Color"
              value={formStyles?.backgroundColor || "#ffffff"}
              onChange={(color) => onFormUpdate?.({ backgroundColor: color })}
            />
            <ColorPicker 
              label="Text Primary Color"
              value={formStyles?.textPrimaryColor || "#000000"}
              onChange={(color) => onFormUpdate?.({ textPrimaryColor: color })}
            />
            <ColorPicker 
              label="Text Secondary Color"
              value={formStyles?.textSecondaryColor || "#666666"}
              onChange={(color) => onFormUpdate?.({ textSecondaryColor: color })}
            />
            <ColorPicker 
              label="Button Background Color"
              value={formStyles?.buttonBgColor || "#000000"}
              onChange={(color) => onFormUpdate?.({ buttonBgColor: color })}
            />
          </div>
        </CollapsibleCard>

        <Separator/>

        <CollapsibleCard 
          key={field?.id || 'empty'}
          title="Field Properties" 
          defaultOpen={!!field}
          titleClassName="text-base font-semibold text-foreground"
        >
          <div className="pt-4">
            {!field ? (
              <div className="flex flex-col items-center justify-center py-10 px-4 text-center bg-muted/20 rounded-xl border border-dashed border-border text-muted-foreground transition-all duration-300">
                <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center mb-3 shadow-sm border border-border">
                  <LucideLayoutPanelLeft className="text-primary opacity-40" size={20} />
                </div>
                <h4 className="font-medium text-foreground text-sm mb-1">No Field Selected</h4>
                <p className="text-[11px] max-w-[180px] leading-relaxed opacity-70">Select a field on the canvas to configure its specific properties.</p>
              </div>
            ) : isLoading ? (
              <div className="space-y-6">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <ErrorBanner message={error} />
            ) : properties.length === 0 ? (
                <Card className='p-2'><p className="text-[11px]  leading-relaxed opacity-70 text-center">There are no configurable properties available for this field.</p></Card>
            ) : (
              <div className="space-y-6">
                {filterVisibleProperties(properties).map(renderProperty)}
              </div>
            )}
          </div>
        </CollapsibleCard>
      </div>
    </div>
  );
};

