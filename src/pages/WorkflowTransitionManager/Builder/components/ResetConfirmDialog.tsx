import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/AlertDialog";
import { useTranslation } from "react-i18next";

interface ResetConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export default function ResetConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
}: ResetConfirmDialogProps) {
  const { t } = useTranslation("workflow");
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent data-testid="dialog-reset-confirm">
        <AlertDialogHeader>
          <AlertDialogTitle>{t("resetDialog.title", "Reset Workflow?")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("resetDialog.description", "This will clear all nodes and connections from the canvas. This action cannot be undone. Make sure you have saved your workflow if you want to keep it.")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-testid="button-cancel-reset">
            {t("resetDialog.cancel", "Cancel")}
          </AlertDialogCancel>
          <AlertDialogAction 
            onClick={onConfirm}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            data-testid="button-confirm-reset"
          >
            {t("resetDialog.resetCanvas", "Reset Canvas")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
