import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useFieldArray, type Control, Controller, useWatch } from 'react-hook-form';
import { Plus, Trash2, MoveRight, Loader2, Info } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DropdownField } from '@/components/dynamic-fields/DropdownField';
import { MultiSelect } from '@/components/ui/MultiSelect';
import { SimpleSelect } from '@/components/ui/Select';
import type { DynamicField } from '@/types/lead-types';
import { apiClient } from '@/lib/api-client';
import { cn } from '@/lib/utils';

interface TransitionFieldsProps {
    control: Control<any>;
    setValue: (name: string, value: any, options?: any) => void;
    sourceFieldDef: DynamicField;
    targetFieldDef: DynamicField;
    disabled?: boolean;
    savedFormId?: string | null;
}

export const TransitionFields: React.FC<TransitionFieldsProps> = ({
    control,
    setValue,
    sourceFieldDef,
    targetFieldDef,
    disabled,
    savedFormId
}) => {
    const { t } = useTranslation("workflow");
    const { fields, append, remove } = useFieldArray({
        control,
        name: "transitions",
    });

    const [sourceOptionsData, setSourceOptionsData] = useState<any[]>([]);
    const [targetOptionsCache, setTargetOptionsCache] = useState<Record<string, any[]>>({});
    const [fetchingTypes, setFetchingTypes] = useState<Set<string>>(new Set());
    const [isLoading, setIsLoading] = useState(false);

    // Watch all transitions to handle row-specific filtering
    const watchedTransitions = useWatch({
        control,
        name: "transitions",
    });

    const sUrl = useMemo(() => Array.isArray(sourceFieldDef.dataItem) ? sourceFieldDef.dataItem[0]?.itemLabel : sourceFieldDef.dataItem, [sourceFieldDef.dataItem]);
    const tUrl = useMemo(() => Array.isArray(targetFieldDef.dataItem) ? targetFieldDef.dataItem[0]?.itemLabel : targetFieldDef.dataItem, [targetFieldDef.dataItem]);

    // CRITICAL: Reset options and cache when the globally saved form ID changes
    // to prevent stale field mappings and ensure data integrity.
    useEffect(() => {
        setSourceOptionsData([]);
        setTargetOptionsCache({});
    }, [savedFormId]);

    // Fetch source field options based on the globally saved form ID
    useEffect(() => {
        const fetchSourceOptions = async () => {
            if (!sUrl || typeof sUrl !== 'string' || !savedFormId) return;
            setIsLoading(true);
            try {
                let finalUrl = sUrl;
                // Append form selection to URL for field-specific lookups
                if (sourceFieldDef.dynamicFieldType === 'TRANSITION_DROPDOWN_URL') {
                    if (sUrl.includes('=')) {
                        finalUrl = `${sUrl}${savedFormId}`;
                    } else {
                        const separator = sUrl.includes('?') ? '&' : '?';
                        finalUrl = `${sUrl}${separator}form=${savedFormId}`;
                    }
                }
                const sRes = await apiClient.get(finalUrl);
                if (sRes.success) setSourceOptionsData((sRes.data as any[]) || []);
            } catch (err) {
                console.error("Failed to fetch transition mapping source options:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchSourceOptions();
    }, [sUrl, savedFormId]);

    // Fetch target options dynamically based on selected source field types
    useEffect(() => {
        if (!tUrl || typeof tUrl !== 'string' || sourceOptionsData.length === 0 || !savedFormId) return;

        (watchedTransitions || []).forEach((t: any) => {
            if (t?.sourceField) {
                const sourceData = sourceOptionsData.find(o => (o.id || o.code || o.key) === t.sourceField);
                const fieldType = sourceData?.fieldType;
                if (fieldType && !targetOptionsCache[fieldType] && !fetchingTypes.has(fieldType)) {
                    // Mark as fetching
                    setFetchingTypes(prev => new Set(prev).add(fieldType));

                    let finalUrl = tUrl;

                    if (targetFieldDef.dynamicFieldType === 'TRANSITION_DROPDOWN_URL') {
                        if (tUrl.includes('=')) {
                            finalUrl = `${tUrl}${savedFormId}`;
                            const innerSeparator = finalUrl.includes('?') ? '&' : '?';
                            finalUrl = `${finalUrl}${innerSeparator}fieldType=${fieldType}`;
                        } else {
                            const separator = tUrl.includes('?') ? '&' : '?';
                            finalUrl = `${tUrl}${separator}form=${savedFormId}&fieldType=${fieldType}`;
                        }
                    } else {
                        const separator = tUrl.includes('?') ? '&' : '?';
                        finalUrl = `${tUrl}${separator}fieldType=${fieldType}`;
                    }

                    apiClient.get(finalUrl)
                        .then(res => {
                            if (res.success) {
                                setTargetOptionsCache(prev => ({ ...prev, [fieldType]: (res.data as any[]) || [] }));
                            }
                        })
                        .catch(err => console.error(`Failed to fetch target options for type ${fieldType}:`, err))
                        .finally(() => {
                            setFetchingTypes(prev => {
                                const newSet = new Set(prev);
                                newSet.delete(fieldType);
                                return newSet;
                            });
                        });
                }
            }
        });
    }, [watchedTransitions, sourceOptionsData, tUrl, targetOptionsCache, fetchingTypes, savedFormId]);

    // Ensure at least one row exists if not disabled
    useEffect(() => {
        if (fields.length === 0 && !disabled) {
            append({ sourceField: null, targetField: null });
        }
    }, [fields, append, disabled]);

    if (!savedFormId) {
        return (
            <div className="flex flex-col items-center justify-center py-10 bg-blue-50/10 dark:bg-blue-900/5 rounded-lg border border-dashed border-primary/20 animate-in fade-in duration-300">
                <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-full mb-3">
                    <Info className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <h4 className="text-sm font-semibold text-foreground mb-1">{t("transition.formRequired", "Form Required")}</h4>
                <p className="text-xs text-muted-foreground text-center max-w-[280px] leading-relaxed">
                    {t("transition.formRequiredDescription", "Please select and save a form from the trigger node to configure field mappings.")}
                </p>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    // Helper to filter out source options already selected in other rows
    const getFilteredSourceOptions = (index: number) => {
        const otherSelectedSources = (watchedTransitions || [])
            .filter((_: any, i: number) => i !== index)
            .map((t: any) => t?.sourceField)
            .filter((v: any) => v !== null && v !== undefined && v !== "");

        return sourceOptionsData.filter(o => {
            const id = o.id || o.code || o.key;
            return !otherSelectedSources.includes(id);
        });
    };

    return (
        <div className="space-y-4 border-muted/50">

            <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-foreground flex items-center">
                    {t("transition.fieldMapping", "Field Mapping")}
                </h4>

                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => append({ sourceField: null, targetField: null })}
                    disabled={disabled}
                    className="h-8 px-3 text-xs border border-primary/20 text-primary hover:bg-primary/5 hover:border-primary/40 transition-all duration-200"
                >
                    <Plus className="w-3.5 h-3.5 mr-1.5" />
                    {t("transition.addMapping", "Add Mapping")}
                </Button>
            </div>

            <div className="space-y-3">
                {fields.map((field, index) => {
                    const currentSource = watchedTransitions?.[index]?.sourceField;
                    const sourceData = currentSource ? sourceOptionsData.find(o =>
                        (o.id || o.code || o.key) === currentSource
                    ) : null;
                    const isTextBased = sourceData && (sourceData.fieldType === 'TEXT' || sourceData.fieldType === 'TEXTAREA');
                    const currentTarget = watchedTransitions?.[index]?.targetField;
                    const isMultiTarget = Array.isArray(currentTarget) && currentTarget.length > 1;

                    const currentTargetOptions = sourceData?.fieldType ? (targetOptionsCache[sourceData.fieldType] || []) : [];
                    const rowMultiSelectTargetOptions = currentTargetOptions.map(item => ({
                        value: String(item.id || item.code || item.key),
                        label: String(item.title || item.label || item.value || item.name || item.key),
                    }));

                    return (
                        <div
                            key={field.id}
                            className="p-3 bg-blue-50/10 dark:bg-blue-900/5 rounded-lg border border-gray-200 dark:border-gray-800 space-y-3 animate-in fade-in slide-in-from-top-1 duration-200"
                        >
                            <div className="flex items-center gap-3">
                                <div className="flex-1">
                                    <Controller
                                        control={control}
                                        name={`transitions.${index}.sourceField`}
                                        render={({ field: { value, onChange, onBlur } }) => (
                                            <DropdownField
                                                field={{
                                                    ...sourceFieldDef,
                                                    formFieldName: `transitions.${index}.sourceField`,
                                                    label: "",
                                                    placeholder: t("transition.sourceField", "Source Field") + (sourceFieldDef.required ? " *" : "")
                                                }}
                                                value={value}
                                                onChange={(name, val) => onChange(val)}
                                                onBlur={onBlur}
                                                disabled={disabled}
                                                prefetchedOptions={getFilteredSourceOptions(index)}
                                            />
                                        )}
                                    />
                                </div>

                                <div className="flex-shrink-0 text-gray-400 opacity-50">
                                    <MoveRight className="w-4 h-4" />
                                </div>

                                <div className="flex-1">
                                    <Controller
                                        control={control}
                                        name={`transitions.${index}.targetField`}
                                        render={({ field: { value, onChange, onBlur } }) => {
                                            const isSplitMode = isTextBased && (watchedTransitions?.[index]?.isSplit || isMultiTarget);
                                            const selectedArray = Array.isArray(value) ? value : (value ? [value] : []);

                                            return (
                                                <div className="flex flex-col gap-1.5 w-full">
                                                    {isSplitMode ? (
                                                        <MultiSelect
                                                            options={rowMultiSelectTargetOptions}
                                                            value={selectedArray}
                                                            onChange={(val) => {
                                                                if (val.length > 3) return; // Enforce max 3 limit
                                                                onChange(val);
                                                                if (val.length > 1) {
                                                                    setValue(`transitions.${index}.isSplit`, true);
                                                                    setValue(`transitions.${index}.isTrim`, false);
                                                                }
                                                            }}
                                                            placeholder={t("transition.targetFields", "Target Field(s)") + (targetFieldDef.required ? " *" : "...")}
                                                            disabled={disabled || !currentSource}
                                                            maxDisplayItems={selectedArray.length}
                                                        />
                                                    ) : (
                                                        <DropdownField
                                                            field={{
                                                                ...targetFieldDef,
                                                                formFieldName: `transitions.${index}.targetField`,
                                                                label: "",
                                                                placeholder: t("transition.targetField", "Target Field") + (targetFieldDef.required ? " *" : "")
                                                            }}
                                                            value={Array.isArray(value) ? value[0] || "" : value}
                                                            onChange={(name, val) => onChange(val)}
                                                            onBlur={onBlur}
                                                            disabled={disabled || !currentSource}
                                                            prefetchedOptions={currentTargetOptions}
                                                        />
                                                    )}
                                                </div>
                                            );
                                        }}
                                    />
                                </div>

                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => remove(index)}
                                    disabled={disabled || fields.length === 1}
                                    className="h-9 w-9 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 shrink-0 transition-all duration-200"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>

                            {isTextBased && (
                                <div className="flex items-start gap-3 px-3 py-3 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 rounded-lg">
                                    <div className="w-full flex items-center gap-4">
                                        <div className="w-1/3">
                                            <SimpleSelect
                                                options={[
                                                    { value: 'none', label: t('transition.none', 'None') },
                                                    { value: 'split', label: t('transition.split', 'Split (Max 3)') },
                                                    { value: 'trim', label: t('transition.trim', 'Trim') }
                                                ]}
                                                value={
                                                    watchedTransitions?.[index]?.isSplit || isMultiTarget ? 'split'
                                                        : watchedTransitions?.[index]?.isTrim ? 'trim'
                                                            : 'none'
                                                }
                                                onValueChange={(val) => {
                                                    if (val === 'split') {
                                                        setValue(`transitions.${index}.isSplit`, true);
                                                        setValue(`transitions.${index}.isTrim`, false);
                                                    } else if (val === 'trim') {
                                                        setValue(`transitions.${index}.isSplit`, false);
                                                        setValue(`transitions.${index}.isTrim`, true);
                                                        if (Array.isArray(currentTarget) && currentTarget.length > 1) {
                                                            setValue(`transitions.${index}.targetField`, currentTarget[0]);
                                                        }
                                                    } else {
                                                        setValue(`transitions.${index}.isSplit`, false);
                                                        setValue(`transitions.${index}.isTrim`, false);
                                                        if (Array.isArray(currentTarget) && currentTarget.length > 1) {
                                                            setValue(`transitions.${index}.targetField`, currentTarget[0]);
                                                        }
                                                    }
                                                }}
                                                disabled={disabled}
                                            />
                                        </div>
                                        <div className="flex-1 text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                                            {watchedTransitions?.[index]?.isSplit || isMultiTarget
                                                ? (Array.isArray(currentTarget) && currentTarget.length > 0)
                                                    ? (
                                                        <>
                                                            {t("transition.splitDescription", "The source value will be split and mapped to: ")}{" "}
                                                            <span className="font-semibold text-gray-900 dark:text-gray-100">
                                                                {currentTarget.slice(0, 5).map((v: any) => rowMultiSelectTargetOptions.find(o => o.value === v)?.label || v).join(" + ")}
                                                                {currentTarget.length > 5 && ` + ${currentTarget.length - 5} more`}
                                                            </span>
                                                        </>
                                                    )
                                                    : t("transition.splitEmptyDescription", "The source value will be split and mapped to the selected target field(s).")
                                                : watchedTransitions?.[index]?.isTrim
                                                    ? t("transition.trimDescription", "The source value will be trimmed of leading/trailing whitespace before mapping.")
                                                    : t("transition.noneDescription", "The full source value will be mapped to the selected target field.")
                                            }
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
