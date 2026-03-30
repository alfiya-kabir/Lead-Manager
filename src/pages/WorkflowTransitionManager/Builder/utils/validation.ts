import { type DynamicField } from "@/types/lead-types";

interface ValidateFormArgs {
  isValid: boolean;
  isConditionNode: boolean;
  formValues: any;
  dynamicFields: DynamicField[];
}

export const validateWorkflowForm = ({
  isValid,
  isConditionNode,
  formValues,
  dynamicFields
}: ValidateFormArgs): boolean => {
  // 1. Basic schema validation via react-hook-form
  if (!isValid) return false;

  // 2. Condition node validation
  if (isConditionNode) {
    const conditions = formValues.structuredConditions;
    if (!conditions || !conditions.groups || conditions.groups.length === 0) return false;
    
    // Check if all conditions in all groups have a value (unless operator is is_empty or has_any_value)
    for (const group of conditions.groups) {
      if (!group.conditions || group.conditions.length === 0) return false;
      for (const cond of group.conditions) {
        if (!cond.field || !cond.operator) return false;
        if (cond.operator !== 'is_empty' && cond.operator !== 'has_any_value' && !cond.value) {
          return false;
        }
      }
    }
    return true;
  }

  // 3. Dynamic fields validation for normal nodes
  const transitionFieldNames = ['sourceField', 'source_field', 'targetField', 'target_field'];
  let hasTransitions = false;

  for (const field of dynamicFields) {
    const fieldName = field.formFieldName || field.dynamicFieldName;

    if (transitionFieldNames.includes(fieldName)) {
      hasTransitions = true;
      continue; // Handled separately below
    }

    if (field.required) {
      // Only enforce required if dependency is met
      const isDependencyMet = field.dependsOn
          ? formValues[field.dependsOn.field] === field.dependsOn.value
          : true;

      if (isDependencyMet) {
          const value = formValues[fieldName];
          if (value === undefined || value === null || value === "") {
            return false;
          }
      }
    }
  }

  // 4. Validate Transitions array if present
  if (hasTransitions) {
    const transitions = formValues.transitions;
    if (transitions && transitions.length > 0) {
      const sourceDef = dynamicFields.find(f => f.formFieldName === 'sourceField' || f.formFieldName === 'source_field');
      const targetDef = dynamicFields.find(f => f.formFieldName === 'targetField' || f.formFieldName === 'target_field');

      for (let i = 0; i < transitions.length; i++) {
        const t = transitions[i];
        if (sourceDef?.required && !t.sourceField) {
          return false;
        }
        if (targetDef?.required && (!t.targetField || (Array.isArray(t.targetField) && t.targetField.length === 0))) {
          return false;
        }
      }
    } else {
      const sourceDef = dynamicFields.find(f => f.formFieldName === 'sourceField' || f.formFieldName === 'source_field');
      if (sourceDef?.required) {
        return false;
      }
    }
  }

  return true;
};
