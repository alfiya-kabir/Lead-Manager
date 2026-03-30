import React from 'react';
import { useTranslation } from 'react-i18next';
import { X, Plus, PlusCircle, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { cn } from '@/lib/utils';
import type { StructuredConditions, ConditionGroup, Condition } from '@/shared/schema';

export interface LogicFilterField {
    field: string;
    uiLabel: string;
    dataType: string;
    parameters?: Array<{
        name: string;
        uiLabel: string;
    }>;
}

export interface LogicFilterOperator {
    label: string;
    value: string;
}

interface LogicFilterBuilderProps {
    value?: StructuredConditions;
    onChange: (value: StructuredConditions) => void;
    fields?: LogicFilterField[];
    operators?: LogicFilterOperator[];
    disabled?: boolean;
}

export const LogicFilterBuilder: React.FC<LogicFilterBuilderProps> = ({ value, onChange, fields, operators, disabled }) => {
    const { t } = useTranslation("workflow");
    const availableFields = fields && fields.length > 0
        ? fields.map(f => ({ label: f.uiLabel, value: f.field, parameters: f.parameters }))
        : [];

    const availableOperators = operators && operators.length > 0
        ? operators
        : [];

    const data = value || {
        logic: 'AND',
        groups: [
            {
                id: Math.random().toString(36).substring(2, 11),
                logic: 'AND',
                conditions: [
                    {
                        id: Math.random().toString(36).substring(2, 11),
                        field: availableFields[0]?.value || '',
                        operator: availableOperators[0]?.value || 'has_any_value',
                        value: '',
                        logic: 'AND',
                    },
                ],
            },
        ],
    };

    const updateData = (newData: StructuredConditions) => {
        onChange(newData);
    };

    const addGroup = () => {
        const newGroup: ConditionGroup = {
            id: Math.random().toString(36).substring(2, 11),
            logic: 'AND',
            conditions: [
                {
                    id: Math.random().toString(36).substring(2, 11),
                    field: availableFields[0]?.value || '',
                    operator: availableOperators[0]?.value || 'has_any_value',
                    value: '',
                    logic: 'AND',
                },
            ],
        };
        updateData({ ...data, groups: [...data.groups, newGroup] });
    };

    const updateGroup = (groupId: string, updatedGroup: ConditionGroup) => {
        updateData({
            ...data,
            groups: data.groups.map((g) => (g.id === groupId ? updatedGroup : g)),
        });
    };

    const removeGroup = (groupId: string) => {
        if (data.groups.length > 1) {
            updateData({
                ...data,
                groups: data.groups.filter((g) => g.id !== groupId),
            });
        }
    };

    return (
        <div className="space-y-6">
            {data.groups.map((group, index) => (
                <React.Fragment key={group.id}>
                    {index > 0 && (
                        <div className="relative flex items-center justify-center py-4">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-dashed border-gray-100 dark:border-gray-800" />
                            </div>
                            <div className="relative flex bg-gray-50 dark:bg-gray-900 p-0.5 rounded-lg border border-gray-100 dark:border-gray-800 shadow-sm">
                                <button
                                    type="button"
                                    onClick={() => updateGroup(group.id, { ...group, logic: 'AND' })}
                                    disabled={disabled}
                                    className={cn(
                                        "px-4 py-1.5 text-[10px] font-bold rounded-md transition-all uppercase tracking-wide",
                                        group.logic === 'OR' ? "text-gray-400 hover:text-gray-900 dark:hover:text-gray-100" : "bg-white dark:bg-gray-800 text-primary-600 shadow-sm",
                                        disabled && "cursor-not-allowed opacity-70"
                                    )}
                                >
                                    AND
                                </button>
                                <button
                                    type="button"
                                    onClick={() => updateGroup(group.id, { ...group, logic: 'OR' })}
                                    disabled={disabled}
                                    className={cn(
                                        "px-4 py-1.5 text-[10px] font-bold rounded-md transition-all uppercase tracking-wide",
                                        group.logic === 'OR' ? "bg-white dark:bg-gray-800 text-primary-600 shadow-sm" : "text-gray-400 hover:text-gray-900 dark:hover:text-gray-100",
                                        disabled && "cursor-not-allowed opacity-70"
                                    )}
                                >
                                    OR
                                </button>
                            </div>
                        </div>
                    )}
                    <ConditionGroupView
                        group={group}
                        onUpdate={(updatedGroup) => updateGroup(group.id, updatedGroup)}
                        onRemove={() => removeGroup(group.id)}
                        isOnlyGroup={data.groups.length === 1}
                        availableFields={availableFields}
                        availableOperators={availableOperators}
                        disabled={disabled}
                    />
                </React.Fragment>
            ))}

            {/* <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={addGroup}
                className="text-primary-600 hover:text-primary-700 hover:bg-primary-50 dark:hover:bg-primary-900/10 font-medium flex items-center gap-2 px-2"
            >
                <Plus className="w-4 h-4" />
                Add another set...
            </Button> */}

            <div className="bg-primary-50 dark:bg-primary-900/5 border border-primary-100 dark:border-primary-900/10 rounded-lg p-4 flex gap-3 items-start">
                <div className="w-8 h-8 rounded-full bg-white dark:bg-gray-900 border border-primary-100 dark:border-primary-900/20 flex items-center justify-center shrink-0 shadow-sm">
                    <HelpCircle className="w-4 h-4 text-primary-600" />
                </div>
                <div className="space-y-1">
                    <h4 className="text-xs font-semibold text-gray-900 dark:text-gray-100">{t("logicBuilder.proTip", "Pro Tip")}</h4>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
                        {t("logicBuilder.proTipDescription", "Use the toggles between rows to create precise logic groups. AND requires both conditions to be met, while OR accepts either. Mix and match for complex segments.")}
                    </p>
                </div>
            </div>
        </div>
    );
};

interface ConditionGroupViewProps {
    group: ConditionGroup;
    onUpdate: (group: ConditionGroup) => void;
    onRemove: () => void;
    isOnlyGroup: boolean;
    availableFields: any[];
    availableOperators: any[];
    disabled?: boolean;
}

const ConditionGroupView: React.FC<ConditionGroupViewProps> = ({ group, onUpdate, onRemove, isOnlyGroup, availableFields, availableOperators, disabled }) => {
    const { t } = useTranslation("workflow");
    const addCondition = () => {
        const newCondition: Condition = {
            id: Math.random().toString(36).substring(2, 11),
            field: availableFields[0]?.value || '',
            operator: availableOperators[0]?.value || 'has_any_value',
            value: '',
            logic: group.conditions[group.conditions.length - 1]?.logic || 'AND',
        };
        onUpdate({ ...group, conditions: [...group.conditions, newCondition] });
    };

    const updateCondition = (conditionId: string, updatedCondition: Condition) => {
        onUpdate({
            ...group,
            conditions: group.conditions.map((c) => (c.id === conditionId ? updatedCondition : c)),
        });
    };

    const removeCondition = (conditionId: string) => {
        if (group.conditions.length > 1) {
            onUpdate({
                ...group,
                conditions: group.conditions.filter((c) => c.id !== conditionId),
            });
        } else if (!isOnlyGroup) {
            onRemove();
        }
    };

    return (
        <div className={cn(
            "group/set bg-white dark:bg-gray-950 border border-gray-100 dark:border-gray-800 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow relative",
            !isOnlyGroup && "pt-6"
        )}>
            {!isOnlyGroup && (
                <button
                    type="button"
                    onClick={onRemove}
                    disabled={disabled}
                    className="absolute top-4 right-5 text-[10px] font-semibold text-gray-400 hover:text-red-500 transition-all z-10 flex items-center gap-1.5 uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <X className="w-3 h-3" />
                    {t("logicBuilder.removeSet", "Remove this set")}
                </button>
            )}
            <div className="p-5 space-y-4">
                {group.conditions.map((condition, index) => (
                    <React.Fragment key={condition.id}>
                        {index > 0 && (
                            <div className="flex items-center gap-4">
                                <div className="flex bg-gray-50 dark:bg-gray-900 p-0.5 rounded-lg border border-gray-100 dark:border-gray-800">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const newConditions = [...group.conditions];
                                            newConditions[index] = { ...condition, logic: 'AND' };
                                            onUpdate({ ...group, conditions: newConditions });
                                        }}
                                        disabled={disabled}
                                        className={cn(
                                            "px-3 py-1 text-[10px] font-bold rounded-md transition-all uppercase tracking-wide",
                                            condition.logic === 'OR' ? "text-gray-500 hover:text-gray-900 dark:hover:text-gray-100" : "bg-white dark:bg-gray-800 text-primary-600 shadow-sm",
                                            disabled && "cursor-not-allowed opacity-70"
                                        )}
                                    >
                                        AND
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const newConditions = [...group.conditions];
                                            newConditions[index] = { ...condition, logic: 'OR' };
                                            onUpdate({ ...group, conditions: newConditions });
                                        }}
                                        disabled={disabled}
                                        className={cn(
                                            "px-3 py-1 text-[10px] font-bold rounded-md transition-all uppercase tracking-wide",
                                            condition.logic === 'OR' ? "bg-white dark:bg-gray-800 text-primary-600 shadow-sm" : "text-gray-500 hover:text-gray-900 dark:hover:text-gray-100",
                                            disabled && "cursor-not-allowed opacity-70"
                                        )}
                                    >
                                        OR
                                    </button>
                                </div>
                                <div className="h-px flex-1 bg-gray-100 dark:bg-gray-800" />
                            </div>
                        )}
                        <ConditionRowView
                            condition={condition}
                            onUpdate={(updated) => updateCondition(condition.id, updated)}
                            onRemove={() => removeCondition(condition.id)}
                            availableFields={availableFields}
                            availableOperators={availableOperators}
                            disabled={disabled}
                        />
                    </React.Fragment>
                ))}

                <div className="pt-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addCondition}
                        disabled={disabled || group.conditions.length >= 2}
                        className="text-primary-600 hover:text-primary-700 hover:bg-primary-50 dark:hover:bg-primary-900/10 font-medium flex items-center gap-2 h-auto py-1.5 px-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <PlusCircle className="w-4 h-4" />
                        <span className="text-xs">{t("logicBuilder.addCondition", "Add a Condition")}</span>
                    </Button>
                </div>
            </div>
        </div>
    );
};

interface ConditionRowViewProps {
    condition: Condition;
    onUpdate: (condition: Condition) => void;
    onRemove: () => void;
    availableFields: any[];
    availableOperators: any[];
    disabled?: boolean;
}

const ConditionRowView: React.FC<ConditionRowViewProps> = ({ condition, onUpdate, onRemove, availableFields, availableOperators, disabled }) => {
    const { t } = useTranslation("workflow");
    const currentField = availableFields.find(f => f.value === condition.field);
    const hasParameters = currentField?.parameters && currentField.parameters.length > 0;

    return (
        <div className="flex items-center gap-3">
            <div className="w-[180px]">
                <Select
                    value={condition.field}
                    disabled={disabled}
                    onValueChange={(val) => {
                        const newField = availableFields.find(f => f.value === val);
                        onUpdate({
                            ...condition,
                            field: val,
                            value: newField?.parameters?.length > 0 ? newField.parameters[0].name : ''
                        });
                    }}
                >
                    <SelectTrigger className="h-10 bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 rounded-lg text-sm">
                        <SelectValue placeholder={t("logicBuilder.selectFieldPlaceholder", "Select field *")} />
                    </SelectTrigger>
                    <SelectContent>
                        {availableFields.map((f) => (
                            <SelectItem key={f.value} value={f.value}>
                                {f.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="w-[180px]">
                <Select
                    value={condition.operator}
                    disabled={disabled}
                    onValueChange={(val) => onUpdate({ ...condition, operator: val })}
                >
                    <SelectTrigger className="h-10 bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 rounded-lg text-sm">
                        <SelectValue placeholder={t("logicBuilder.selectOperatorPlaceholder", "Select operator *")} />
                    </SelectTrigger>
                    <SelectContent>
                        {availableOperators.map((o) => (
                            <SelectItem key={o.value} value={o.value}>
                                {o.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="flex-1 min-w-[120px]">
                {hasParameters ? (
                    <Select
                        value={condition.value}
                        onValueChange={(val) => onUpdate({ ...condition, value: val })}
                        disabled={disabled || condition.operator === 'has_any_value' || condition.operator === 'is_empty'}
                    >
                        <SelectTrigger className="h-10 bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 rounded-lg text-sm">
                            <SelectValue placeholder={t("logicBuilder.selectValuePlaceholder", "Select value *")} />
                        </SelectTrigger>
                        <SelectContent>
                            {currentField.parameters.map((p: any) => (
                                <SelectItem key={p.name} value={p.name}>
                                    {p.uiLabel}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                ) : (
                    <Input
                        className="h-10 bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 rounded-lg text-sm placeholder:text-gray-400/50"
                        placeholder={t("logicBuilder.valuePlaceholder", "Value *")}
                        value={condition.value}
                        onChange={(e) => onUpdate({ ...condition, value: e.target.value })}
                        disabled={disabled || condition.operator === 'has_any_value' || condition.operator === 'is_empty'}
                    />
                )}
            </div>

            <button
                type="button"
                onClick={onRemove}
                disabled={disabled}
                className="p-2 text-gray-400 hover:text-red-500 transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    );
};
