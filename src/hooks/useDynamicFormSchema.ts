import { useMemo } from "react";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import type { FormField } from "@/types/forms";
import { toCamelCase } from "@/lib/utils";
import { isValidPhoneNumber } from 'react-phone-number-input';

interface DynamicFormSchema {
  validationSchema: z.ZodObject<any>;
  defaultValues: Record<string, any>;
}

export const useDynamicFormSchema = (fields: FormField[]): DynamicFormSchema => {
  const { t } = useTranslation('forms');

  // Memoize the validation messages to prevent recreation on each render
  const validationMessages = useMemo(() => ({
    emailInvalid: t('validation.emailInvalid'),
    urlInvalid: t('validation.urlInvalid'),
    phoneNumberInvalid: t('validation.phoneNumberInvalid'),
    phoneNumberLength: t('validation.phoneNumberLength'),
    numberInvalid: t('validation.numberInvalid'),
    decimalInvalid: t('validation.decimalInvalid'),
    timeInvalid: t('validation.timeInvalid'),
    fieldRequired: (field: string) => t('validation.fieldRequired', { field }),
  }), [t]);

  return useMemo(() => {
    if (fields.length === 0) {
      return { validationSchema: z.object({}), defaultValues: {} };
    }

    const schema: { [key: string]: z.ZodTypeAny } = {};
    const defaults: { [key: string]: any } = {};

    // Making sure to include newly added prefixComponent fields in the schema generation
    const allFields = fields.reduce((acc, field) => {
      acc.push(field);
      if (field.prefixComponent) {
        acc.push(field.prefixComponent);
      }
      return acc;
    }, [] as FormField[]);

    allFields.forEach(field => {
      const fieldName = field.formFieldName || toCamelCase(field.dynamicFieldName);
      let fieldSchema: z.ZodTypeAny;

      // For NUMBER and DECIMAL types, the .optional().or(z.literal('')) modifiers
      // must be applied only when the field is NOT required. If applied before
      // the .min(1) validation for required fields, it creates a ZodUnion type,
      // which does not have a .min() method, causing a TypeError.
      // 1. Determine the base Zod type based on field type only (no field.default logic)
      switch (field.dynamicFieldType) {
        case 'EMAIL':
          fieldSchema = z.string().email({ message: validationMessages.emailInvalid });
          break;
        case 'URL':
          fieldSchema = z.string().url({ message: validationMessages.urlInvalid });
          break;
        case 'PHONE':
          // This validates phone number length and format according to international standards
          // The library automatically validates based on the country code in the E.164 number
          // Note: Empty values return true here - required/optional logic is handled separately
          fieldSchema = z.string().refine((phone) => {
            // If empty, let the required/optional validator handle it
            if (!phone || !phone.trim()) return true;
            try {
              return isValidPhoneNumber(phone);
            } catch {
              return false;
            }
          }, { message: validationMessages.phoneNumberInvalid });
          break;
        case 'NUMBER':
          fieldSchema = z.string().regex(/^\d*$/, { message: validationMessages.numberInvalid });
          break;
        case 'DECIMAL':
          fieldSchema = z.string().regex(/^\d*\.?\d*$/, { message: validationMessages.decimalInvalid });
          break;
        case 'DATE':
        case 'DATETIME':
          fieldSchema = z.string();
          break;
        case 'TIME':
          fieldSchema = z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: validationMessages.timeInvalid }).optional().or(z.literal(''));
          break;
        case 'BOOLEAN':
          fieldSchema = z.boolean();
          break;
        case 'CHECKBOX':
          // If there are dataItem options, it's a checkbox group (string with comma-separated values), otherwise it's a single checkbox (boolean)
          if (field.dataItem && field.dataItem.length > 0) {
            fieldSchema = z.string();
          } else {
            fieldSchema = z.boolean();
          }
          break;
        case 'TEXTAREA':
          // Textarea typically doesn't have dataItem options, but if it does, handle similarly to text
          fieldSchema = z.string();
          break;
        case 'DROPDOWN':
        case 'DROPDOWN_URL':
        case 'MULTISELECT':
          // For dropdowns, we need to handle both string and number types
          // Create a schema that accepts both and apply string-specific validations carefully
          fieldSchema = z.union([
            z.string().min(1), // For required dropdowns, ensure non-empty string
            z.number() // Allow numbers as well
          ]);
          break;
        default:
          fieldSchema = z.string();
          break;
      }

      // 2. Apply backend-driven validation rules from field.validation
      if (field.validation) {
        if (field.dynamicFieldType === 'DROPDOWN' || field.dynamicFieldType === 'DROPDOWN_URL' || field.dynamicFieldType === 'MULTISELECT') {
          // Skip validation for dropdown fields since they use union types
        } else {
          if (field.validation.minLength !== undefined) {
            fieldSchema = (fieldSchema as z.ZodString).min(field.validation.minLength, {
              message: `${field.dynamicFieldName} must be at least ${field.validation.minLength} characters.`
            });
          }
          if (field.validation.maxLength !== undefined) {
            fieldSchema = (fieldSchema as z.ZodString).max(field.validation.maxLength, {
              message: `${field.dynamicFieldName} must be at most ${field.validation.maxLength} characters.`
            });
          }
          if (field.validation.pattern) {
            fieldSchema = (fieldSchema as z.ZodString).regex(field.validation.pattern, {
              message: `${field.dynamicFieldName} format is invalid.`
            });
          }
        }
      }

      // 3. Apply required/optional modifiers using ONLY field.required (not field.default)
      if (field.required) {
        // For required fields, ensure they have a value
        if (field.dynamicFieldType === 'TEXT' || field.dynamicFieldType === 'EMAIL' ||
          field.dynamicFieldType === 'URL' || field.dynamicFieldType === 'PHONE' ||
          field.dynamicFieldType === 'TEXTAREA' || field.dynamicFieldType === 'DATETIME' ||
          field.dynamicFieldType === 'DATE' || field.dynamicFieldType === 'TIME' ||
          field.dynamicFieldType === 'NUMBER' || field.dynamicFieldType === 'DECIMAL' ||
          field.dynamicFieldType === 'RADIO') {
          fieldSchema = (fieldSchema as z.ZodString).min(1, { message: validationMessages.fieldRequired(field.dynamicFieldName) });
        } else if (field.dynamicFieldType === 'DROPDOWN' || field.dynamicFieldType === 'DROPDOWN_URL' || field.dynamicFieldType === 'MULTISELECT') {
          // Dropdowns already have min(1) validation in their union schema
        } else if (field.dynamicFieldType === 'BOOLEAN' ||
          (field.dynamicFieldType === 'CHECKBOX' && (!field.dataItem || field.dataItem.length === 0))) {
          // For boolean fields and single checkboxes, we don't add min(1) validation
          // since they can have true/false values. The field will be required but can accept both values.
          // We just don't make it optional, so it must have a value (true or false)
        }
      } else {
        // For optional fields, make them optional
        if (field.dynamicFieldType === 'DROPDOWN' || field.dynamicFieldType === 'DROPDOWN_URL' || field.dynamicFieldType === 'MULTISELECT') {
          // For dropdowns, make the union optional and nullable, and allow empty string
          fieldSchema = z.union([
            z.string().min(1),
            z.number()
          ]).optional().nullable().or(z.literal(""));  //allow null values and empty strings for non-required fields,so that upon clearing drodpown it doesn't throw validation error
        } else {
          fieldSchema = fieldSchema.optional();
          if (field.dynamicFieldType === 'TEXT' || field.dynamicFieldType === 'EMAIL' ||
            field.dynamicFieldType === 'URL' || field.dynamicFieldType === 'PHONE' ||
            field.dynamicFieldType === 'TEXTAREA' || field.dynamicFieldType === 'DATETIME' ||
            field.dynamicFieldType === 'DATE' || field.dynamicFieldType === 'TIME' ||
            field.dynamicFieldType === 'NUMBER' || field.dynamicFieldType === 'DECIMAL' ||
            field.dynamicFieldType === 'RADIO') {
            fieldSchema = fieldSchema.or(z.literal(""));
          }
        }
      }

      schema[fieldName] = fieldSchema;

      // 4. Set default values based on field type, NOT on field.default (field.default is only for sorting)
      defaults[fieldName] = field.value !== undefined ? field.value :
        (field.dynamicFieldType === 'BOOLEAN' ||
          (field.dynamicFieldType === 'CHECKBOX' && (!field.dataItem || field.dataItem.length === 0))) ? false :
          (field.dynamicFieldType === 'CHECKBOX' && field.dataItem && field.dataItem.length > 0) ? '' :
            (field.dynamicFieldType === 'MULTISELECT') ? '' :
              (field.dynamicFieldType === 'NUMBER' || field.dynamicFieldType === 'DECIMAL' ||
                field.dynamicFieldType === 'DATE' || field.dynamicFieldType === 'TIME') ? '' : '';
    });

    return {
      validationSchema: z.object(schema),
      defaultValues: defaults,
    };
  }, [fields, validationMessages]);
};
