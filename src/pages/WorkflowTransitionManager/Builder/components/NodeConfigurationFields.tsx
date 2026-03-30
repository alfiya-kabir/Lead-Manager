import { useRef, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { Node } from "@xyflow/react";
import { Loader2, ClipboardList } from "lucide-react";
import { type Control, type UseFormReturn } from "react-hook-form";
import { CommonFieldRenderer } from "@/components/forms/CommonFieldRenderer";
import { WorkflowService } from "@/services/workflow-service";
import { type DynamicField, type DynamicFieldType } from "@/types/lead-types";
import { getFieldDisabledState, toCamelCase } from "@/lib/utils";
import { triggerNodeTypes, actionNodeTypes, type WorkflowNodeData } from "@/shared/schema";
import { TransitionFields } from "./TransitionFields";

interface NodeConfigurationFieldsProps {
    selectedNode: Node<WorkflowNodeData>;
    control: Control<any>;
    setValue: (name: string, value: any, options?: any) => void;
    formValues: any;
    formState: UseFormReturn<any>["formState"];
    open: boolean;
    onFieldsLoaded?: (fields: DynamicField[], isLoading?: boolean) => void;
    savedFormId?: string | null;
    isReadOnly?: boolean;
}

export function NodeConfigurationFields({
    selectedNode,
    control,
    setValue,
    formValues,
    formState,
    open,
    onFieldsLoaded,
    savedFormId,
    isReadOnly
}: NodeConfigurationFieldsProps) {
    const { t } = useTranslation("workflow");
    const [dynamicFields, setDynamicFields] = useState<DynamicField[]>([]);
    const [isLoadingSchema, setIsLoadingSchema] = useState(false);
    const [actionSchemaKey, setActionSchemaKey] = useState<string | null>(null);
    const lastFetchRef = useRef<{ id: number; type: 'trigger' | 'action' } | null>(null);

    useEffect(() => {
        const fetchSchema = async () => {
            const triggerId = selectedNode?.data.triggerId;
            const actionId = (selectedNode?.data as any)?.actionId;

            // Refined detection logic
            const isTrigger = !!triggerId || triggerNodeTypes.includes(selectedNode?.data.type as any);
            const isAction = !!actionId || actionNodeTypes.includes(selectedNode?.data.type as any);

            const effectiveId = isTrigger ? triggerId : actionId;
            const fetchType = isTrigger ? 'trigger' : 'action';

            if (!effectiveId || (!isTrigger && !isAction)) {
                setDynamicFields([]);
                return;
            }

            // Guard: Skip if already fetched for this ID and type
            if (lastFetchRef.current?.id === effectiveId && lastFetchRef.current?.type === fetchType) {
                // trigger callback even if skipped so the drawer knows it's ready
                if (onFieldsLoaded) {
                    onFieldsLoaded(dynamicFields, false);
                }
                return;
            }

            setIsLoadingSchema(true);
            if (onFieldsLoaded) onFieldsLoaded([], true);
            try {
                const response = isTrigger
                    ? await WorkflowService.getTriggerSchema(triggerId!)
                    : await WorkflowService.getActionSchema(actionId!);

                if (response.success) {
                    lastFetchRef.current = { id: effectiveId, type: fetchType };

                    const schemaData = isTrigger ? response.data?.triggerSchema : response.data?.actionSchema;
                    setActionSchemaKey(schemaData?.key || null);

                    if (schemaData?.parameters) {
                        const params = schemaData.parameters;
                        const mappedFields: DynamicField[] = params.map((param: any) => ({
                            dynamicFieldName: param.key || param.name || "",
                            label: param.uiLabel || param.label || param.name || "",
                            formFieldName: param.key || param.name || "",
                            dynamicFieldType: param.fieldType as DynamicFieldType,
                            required: param.required,
                            sortOrder: param.sortOrder,
                            placeholder: param.placeholder || "",
                            helperText: param.helperText || param.description,
                            dataItem: Array.isArray(param.values)
                                ? param.values.map((v: string) => ({ itemLabel: v, sortOrder: 0 }))
                                : typeof param.values === 'string'
                                    ? [{ itemLabel: param.values, sortOrder: 0 }]
                                    : [],
                            dependsOn: param.dependsOn,
                        }));
                        const sortedFields = mappedFields.sort((a, b) => a.sortOrder - b.sortOrder);
                        setDynamicFields(sortedFields);
                        if (onFieldsLoaded) onFieldsLoaded(sortedFields, false);

                        // Initialize first row here if it's a transition node
                        if (schemaData?.key === 'transition') {
                            if (!formValues.transitions || formValues.transitions.length === 0) {
                                setValue('transitions', [{ sourceField: null, targetField: null }]);
                            }
                        }
                    } else {
                        setDynamicFields([]);
                        if (onFieldsLoaded) onFieldsLoaded([], false);
                    }
                } else {
                    setDynamicFields([]);
                    if (onFieldsLoaded) onFieldsLoaded([], false);
                }
            } catch (err) {
                console.error("Failed to fetch schema:", err);
                setDynamicFields([]);
                if (onFieldsLoaded) onFieldsLoaded([], false);
            } finally {
                setIsLoadingSchema(false);
            }
        };

        if (open && selectedNode && selectedNode.data.type !== "condition") {
            fetchSchema();
        }
    }, [selectedNode, open]);

    if (isLoadingSchema) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <Loader2 className="w-8 h-8 animate-spin mb-2" />
                <p className="text-sm">{t("properties.loadingProperties", "Loading trigger properties...")}</p>
            </div>
        );
    }

    if (dynamicFields.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <ClipboardList className="w-8 h-8 mb-2 opacity-20" />
                <p className="text-sm">{t("properties.noConfiguration", "No additional configuration required for this step.")}</p>
            </div>
        );
    }

    const filteredFields = dynamicFields.filter(field => {
        if (actionSchemaKey === 'transition') {
            const name = field.formFieldName;
            return name !== 'source_field' && name !== 'sourceField' &&
                name !== 'target_field' && name !== 'targetField';
        }
        return true;
    });

    return (
        <div className="space-y-4">
            {filteredFields.length > 0 && (
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-foreground">
                        {t("properties.configuration", "Configuration")}
                    </h3>
                </div>
            )}

            {filteredFields.map((field) => {
                const fieldName = field.formFieldName || toCamelCase(field.dynamicFieldName);
                const isDependencyMet = field.dependsOn
                    ? formValues[field.dependsOn.field] === field.dependsOn.value
                    : true;

                return (
                    <CommonFieldRenderer
                        key={fieldName}
                        field={field}
                        control={control}
                        error={formState.errors[fieldName]?.message as string}
                        disabled={isReadOnly || !isDependencyMet || getFieldDisabledState(field, true, formState.isSubmitting)}
                        isSubmitting={formState.isSubmitting}
                        isSubmitted={formState.isSubmitted}
                    />
                );
            })}

            {actionSchemaKey === 'transition' && (
                (() => {
                    const sourceFieldDef = dynamicFields.find(f =>
                        f.formFieldName === 'source_field' || f.formFieldName === 'sourceField'
                    );
                    const targetFieldDef = dynamicFields.find(f =>
                        f.formFieldName === 'target_field' || f.formFieldName === 'targetField'
                    );

                    if (sourceFieldDef && targetFieldDef) {
                        return (
                            <TransitionFields
                                control={control}
                                setValue={setValue}
                                sourceFieldDef={sourceFieldDef}
                                targetFieldDef={targetFieldDef}
                                disabled={isReadOnly || formState.isSubmitting}
                                savedFormId={savedFormId}
                            />
                        );
                    }
                    return null;
                })()
            )}
        </div>
    );
}
