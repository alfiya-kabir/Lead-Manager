import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { Node } from "@xyflow/react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/Button";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Form,
} from "@/components/ui/form";
import { workflowNodeDataSchema, type WorkflowNodeData } from "@/shared/schema";
import { NodeConfigurationFields } from "./NodeConfigurationFields";
import { ConditionConfigurationFields } from "./ConditionConfigurationFields";
import { type DynamicField } from "@/types/lead-types";
import { validateWorkflowForm } from "../utils/validation";

interface PropertiesDrawerProps {
  open: boolean;
  selectedNode: Node<WorkflowNodeData> | null;
  onOpenChange: (open: boolean) => void;
  onUpdateNode: (nodeId: string, data: WorkflowNodeData) => void;
  onDeleteNode: (nodeId: string) => void;
  savedFormId?: string | null;
  isReadOnly?: boolean;
}

export default function PropertiesDrawer({
  open,
  selectedNode,
  onOpenChange,
  onUpdateNode,
  onDeleteNode,
  savedFormId,
  isReadOnly,
}: PropertiesDrawerProps) {
  const { t } = useTranslation("workflow");
  const effectiveSchema = useMemo(() => {
    return workflowNodeDataSchema;
  }, []);

  const [dynamicFields, setDynamicFields] = useState<DynamicField[]>([]);

  const form = useForm<any>({
    resolver: zodResolver(effectiveSchema),
    defaultValues: selectedNode?.data || {
      type: "purchase_request",
      label: "",
      description: "",
      structuredConditions: undefined,
    },
    mode: "onChange",
  });

  const formValues = useWatch({ control: form.control });

  useEffect(() => {
    if (open && selectedNode) {
      form.reset(selectedNode.data);
    }
  }, [selectedNode, form, open]);

  const onSubmit = (data: WorkflowNodeData) => {
    if (selectedNode) {
      onUpdateNode(selectedNode.id, { ...data, isValid: isFormValid });
      onOpenChange(false);
    }
  };

  const handleDelete = () => {
    if (selectedNode) {
      onDeleteNode(selectedNode.id);
      onOpenChange(false);
    }
  };

  const stepName = selectedNode ? selectedNode.data.label : "";
  const stepDescription = selectedNode ? selectedNode.data.description : "";
  const isConditionNode = selectedNode?.data.type === "condition";

  // Manual validation logic
  const isFormValid = useMemo(() => {
    return validateWorkflowForm({
      isValid: form.formState.isValid,
      isConditionNode,
      formValues,
      dynamicFields
    });
  }, [form.formState.isValid, isConditionNode, formValues, dynamicFields]);

  if (!selectedNode) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full max-w-[600px] sm:max-w-[700px] p-0 flex flex-col">
        <SheetHeader className="px-6 py-4 border-b">
          <SheetTitle className="text-lg font-semibold">
            {t("properties.title", { name: stepName, defaultValue: `${stepName} Properties` })}
          </SheetTitle>
          <SheetDescription>
            {stepDescription}
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="h-full flex flex-col min-h-[500px]">
              <div className="px-6 py-4 space-y-6 mt-0">
                {isConditionNode ? (
                  <ConditionConfigurationFields
                    selectedNode={selectedNode}
                    control={form.control}
                    open={open}
                    isReadOnly={isReadOnly}
                  />
                ) : (
                  <NodeConfigurationFields
                    selectedNode={selectedNode}
                    control={form.control}
                    setValue={form.setValue}
                    formValues={formValues}
                    formState={form.formState}
                    open={open}
                    onFieldsLoaded={(fields) => setDynamicFields(fields)}
                    savedFormId={savedFormId}
                    isReadOnly={isReadOnly}
                  />
                )}
              </div>
            </form>
          </Form>
        </ScrollArea>

        <div className="px-6 py-4 border-t bg-background sticky bottom-0">
          <div className="flex items-center justify-between gap-3">

            {/* Left side (Delete) */}
            {!isReadOnly && (
              <Button
                type="button"
                variant="outline"
                onClick={handleDelete}
                data-testid="button-delete-node"
                className="border border-red-500 text-red-500 hover:bg-red-50 hover:border-red-600 hover:text-red-600 transition-all duration-200"
              >
                {t("properties.deleteStep", "Delete Step")}
              </Button>
            )}

            {/* Right side (Actions) */}
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel-properties"
              >
                {isReadOnly ? "Close" : "Cancel"}
              </Button>
              {
                !isReadOnly && (
                  <Button
                    onClick={form.handleSubmit(onSubmit)}
                    data-testid="button-save-properties"
                    disabled={!isFormValid}
                  >
                    {t("properties.saveChanges", "Save Changes")}
                  </Button>
                )
              }
            </div >

          </div >
        </div >
      </SheetContent >
    </Sheet >
  );
}
