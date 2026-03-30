import React from 'react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Checkbox } from '@/components/ui/Checkbox';
import { Switch } from '@/components/ui/switch';
import { RadioGroup } from '@/components/ui/RadioGroup';
import { DatePicker } from '@/components/ui/DatePicker';
import { MultiSelect } from '@/components/ui/MultiSelect';
import { SearchableSelect } from '@/components/ui/SearchableSelect';
import { Label } from '@/components/ui/Label';
import { Separator } from '@/components/ui/Separator';
import { OptionsEditor } from './OptionsEditor';
import captchImg from '@/assets/captcha.png';
import { TermsField } from './FieldCard/TermsField';
import type { formStyle } from '@/types/form-builder';

export type FieldControlMode = 'preview' | 'editor';

interface FieldControlProps {
  type: string;
  label?: React.ReactNode;
  value?: any;
  placeholder?: string;
  options?: any;
  onChange?: (value: any) => void;
  mode?: FieldControlMode;
  readOnly?: boolean;
  disabled?: boolean;
  helpText?: string | null;
  linkUrl?: string;
  formStyles?: formStyle;
  id?: string | number;
  infoText?: string;
  defaultValue?: any;
  min?: string | number;
  max?: string | number;
}

export const FieldControl: React.FC<FieldControlProps> = ({
  type,
  label,
  value,
  placeholder,
  options = [],
  onChange,
  mode = 'preview',
  readOnly,
  disabled,
  helpText,
  linkUrl,
  formStyles,
  id,
  infoText,
  defaultValue,
  min,
  max
}) => {
  const isEditor = mode === 'editor';

  // Normalize options for different components (expecting {label, value}[])
  const normalizedOptions = (options as { label: string; value: string }[])
    .filter(opt => opt && typeof opt === 'object' && opt.label?.trim() !== '')
    .map(opt => ({ 
      value: opt.value || opt.label || '', 
      label: opt.label || opt.value || '' 
    }));

  if (isEditor) {
    switch (type) {
      case 'boolean':
        return (
          <div className="flex flex-col gap-1 py-1">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium">{label}</Label>
              <Switch checked={value} onCheckedChange={onChange} disabled={disabled} />
            </div>
            {infoText && (
              <p className="text-[0.7rem] text-muted-foreground leading-normal opacity-70">
                {infoText}
              </p>
            )}
          </div>
        );

      case 'textarea':
        return (
          <div className="space-y-2">
            {label && <Label className="text-xs font-medium">{label}</Label>}
            <Textarea 
              value={value || ''} 
              onChange={(e) => onChange?.(e.target.value)}
              placeholder={placeholder}
              className="resize-none"
              disabled={disabled}
            />
          </div>
        );
      case 'dropdown':
      case 'select':
      case 'radio':
      case 'checkbox':
      case 'multiselect':
        // Ensure options is always a valid array for OptionsEditor. 
        // Initially backend sends an empty string or null for default options.
        const currentOptions = Array.isArray(value) 
          ? value 
          : (typeof value === 'string' && value.trim() !== '') 
            ? [{ label: value, value: value }] 
            : [];
        
        return (
          <div className="space-y-4">
             <OptionsEditor 
                options={currentOptions} 
                onChange={(newOptions) => onChange?.(newOptions)} 
             />
          </div>
        );
      
      case 'tab':
        return (
          <div className="space-y-3">
            <Label className="text-xs font-medium">{label}</Label>
            <div className="flex items-center gap-1 p-1 bg-muted/50 rounded-lg border border-border">
              {options.map((opt: { key: string; label: string; displayName?: string; value?: string }) => (
                <button 
                  key={opt.key}
                  onClick={() => onChange?.(opt.key)}
                  className={cn(
                    "flex-1 text-[10px] py-1.5 rounded-md transition-all font-medium", 
                    value === opt.key 
                        ? "bg-background shadow-sm text-foreground" 
                        : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                  )}
                >
                  {opt.displayName || opt.label || opt.value || opt.key}
                </button>
              ))}
            </div>
          </div>
        );

      case 'date':
        // Parse date string for DatePicker
        const dateValue = value ? new Date(value) : null;
        const isValidDate = dateValue instanceof Date && !isNaN(dateValue.getTime());

        return (
          <div className="space-y-2">
            {label && <Label className="text-xs font-medium">{label}</Label>}
            <DatePicker
              value={isValidDate ? dateValue : null}
              onChange={(date) => onChange?.(date ? date.toISOString().split('T')[0] : '')}
              placeholder={placeholder || "Select date"}
            />
            {infoText && (
              <p className="text-[0.7rem] text-muted-foreground leading-normal opacity-70">
                {infoText}
              </p>
            )}
          </div>
        );

      default:
        return (
          <div className="space-y-2">
            {label && <Label className="text-xs font-medium">{label}</Label>}
            <Input 
              type={type === 'number' ? 'number' : 'text'}
              value={value || ''} 
              onChange={(e) => onChange?.(e.target.value)}
              placeholder={placeholder}
              className="h-9"
              min={min}
              max={max}
              disabled={disabled}
            />
            {infoText && (
              <p className="text-[0.7rem] text-muted-foreground leading-normal opacity-70">
                {infoText}
              </p>
            )}
          </div>
        );
    }
  }

  // Preview Mode (Canvas)
  switch (type) {
    case 'heading':
      return (
        <input
          type="text"
          className="w-full font-bold bg-transparent border-none focus:ring-0 p-0 placeholder:text-muted-foreground/50"
          style={{ color: formStyles?.textSecondaryColor || 'inherit' }}
          value={label as any}
          readOnly
          placeholder="Heading text"
        />
      );

    case 'divider':
      return <Separator className="my-4 bg-border" />;

    case 'terms':
      return (
        <TermsField 
          id={id!} 
          label={label as any} 
          linkUrl={linkUrl} 
          formStyles={formStyles} 
        />
      );

    case 'textarea':
      return <Textarea placeholder={placeholder} className="bg-background border-input pointer-events-none min-h-[100px]" readOnly />;
    
    case 'select':
    case 'dropdown':
      return (
        <SearchableSelect
          options={normalizedOptions}
          value=""
          onChange={() => {}}
          placeholder={placeholder || "Choose an option"}
        />
      );

    case 'radio':
      return (
        <RadioGroup
          name={id?.toString() || 'radio'}
          options={normalizedOptions}
          value=""
          onChange={() => {}}
          // disabled
        />
      );

    case 'checkbox':
      // For terms and conditions type fields, we might have a single checkbox with a label and link instead of multiple options
      if (normalizedOptions.length === 0 && (label || linkUrl)) {
        return (
          <div className="flex items-start gap-2 py-1">
            <Checkbox id={`terms-${id}`}  className="mt-1" disabled/>
          </div>
        );
      }
      return (
        <div className="space-y-2 py-1">
          {normalizedOptions.map((opt, i) => (
            <div key={i} className="flex items-start gap-2">
              <Checkbox id={`${id}-${i}`} disabled className="mt-1" />
              <span className="text-sm break-all flex-1 min-w-0">{opt.label}</span>
            </div>
          ))}
        </div>
      );

    case 'date':
      return (
        <DatePicker
          value={null}
          onChange={() => {}}
          placeholder={placeholder || "Select date"}
          // disabled
        />
      );

    case 'number':
      return <Input type="number" placeholder={placeholder} className="bg-background border-input pointer-events-none" readOnly />;

    case 'multiselect':
      return (
        <MultiSelect
          options={normalizedOptions}
          value={[]}
          onChange={() => {}}
          placeholder={placeholder}
        />
      );

    case 'captcha':
      return (
        <img src={captchImg} alt="CAPTCHA" className=" h-12 object-contain rounded-md" />
      );

    default:
      return (
        <Input
          type={type === 'tel' ? 'tel' : type === 'email' ? 'email' : 'text'}
          placeholder={placeholder}
          className="bg-background border-input pointer-events-none"
          // value={defaultValue}
          readOnly
        />
      );
  }
};
