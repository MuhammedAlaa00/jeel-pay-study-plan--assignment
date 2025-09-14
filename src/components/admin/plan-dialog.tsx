import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PlanForm } from "./plan-form";
import { Plan } from "@/lib/validations";
import { useTranslations } from "next-intl";

interface PlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan?: Plan | null;
  onSubmit: (data: Plan) => void;
  isLoading?: boolean;
}

export function PlanDialog({
  open,
  onOpenChange,
  plan,
  onSubmit,
  isLoading = false,
}: PlanDialogProps) {
  const t = useTranslations("admin");
  const tDialog = useTranslations("dialog");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{plan ? t("editPlan") : t("createPlan")}</DialogTitle>
          <DialogDescription>
            {plan
              ? tDialog("updatePlanDescription")
              : tDialog("createPlanDescription")}
          </DialogDescription>
        </DialogHeader>

        <PlanForm plan={plan} onSubmit={onSubmit} isLoading={isLoading} />
      </DialogContent>
    </Dialog>
  );
}
