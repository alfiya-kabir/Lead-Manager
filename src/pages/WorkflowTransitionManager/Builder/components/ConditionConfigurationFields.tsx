import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { Node } from "@xyflow/react";
import { type Control } from "react-hook-form";
import { WorkflowService } from "@/services/workflow-service";
import { type WorkflowNodeData } from "@/shared/schema";
import { LogicFilterBuilder } from "./LogicFilterBuilder";
import {
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from "@/components/ui/form";

interface ConditionConfigurationFieldsProps {
    selectedNode: Node<WorkflowNodeData>;
    control: Control<any>;
    open: boolean;
    isReadOnly?: boolean;
}

export function ConditionConfigurationFields({
    selectedNode,
    control,
    open,
    isReadOnly
}: ConditionConfigurationFieldsProps) {
    const { t } = useTranslation("workflow");
    const [conditionFields, setConditionFields] = useState<any[]>([]);
    const [conditionProperties, setConditionProperties] = useState<any[]>([]);

    useEffect(() => {
        const fetchConditionDetails = async () => {
            const actionId = (selectedNode?.data as any)?.actionId || selectedNode?.data.triggerId || 1;

            try {
                const [fieldsResponse, propsResponse] = await Promise.all([
                    WorkflowService.getConditionFields(actionId),
                    WorkflowService.getConditionProperties()
                ]);

                if (fieldsResponse.success && fieldsResponse.data?.[0]?.conditionSchema) {
                    setConditionFields(fieldsResponse.data[0].conditionSchema);
                } else {
                    setConditionFields([]);
                }

                if (propsResponse.success && propsResponse.data?.content) {
                    const mappedProps = propsResponse.data.content.map((p: any) => ({
                        label: p.name,
                        value: p.key
                    }));
                    setConditionProperties(mappedProps);
                } else {
                    setConditionProperties([]);
                }
            } catch (err) {
                console.error("Failed to fetch condition details:", err);
                setConditionFields([]);
                setConditionProperties([]);
            }
        };

        if (open && selectedNode && selectedNode.data.type === "condition") {
            fetchConditionDetails();
        }
    }, [selectedNode, open]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-foreground">
                        {t("properties.conditionalLogic", "Conditional Logic")}
                    </h3>
                </div>
            </div>

            <FormField
                control={control}
                name="structuredConditions"
                render={({ field }) => (
                    <FormItem>
                        <FormControl>
                            <LogicFilterBuilder
                                value={field.value}
                                onChange={field.onChange}
                                fields={conditionFields}
                                operators={conditionProperties}
                                disabled={isReadOnly}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </div>
    );
}
