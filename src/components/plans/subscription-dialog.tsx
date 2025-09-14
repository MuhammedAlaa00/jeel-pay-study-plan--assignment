import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Plan } from "@/lib/validations";
import { useRtl } from "@/lib/i18n-context";
import { useTranslations } from "next-intl";

interface SubscriptionDialogProps {
  plan: Plan;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

export function SubscriptionDialog({
  plan,
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
}: SubscriptionDialogProps) {
  const t = useTranslations("common");
  const tDialog = useTranslations("dialog");
  const tPlans = useTranslations("plans");
  const { flexDirection, isRtl } = useRtl();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {tDialog("subscribeTitle", { title: plan.title })}
          </DialogTitle>
          <DialogDescription>
            {tDialog("subscribeDescription")}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <div className="space-y-3">
            <div className={`flex justify-between ${flexDirection()}`}>
              <span>{tDialog("plan")}:</span>
              <span className="font-medium">{plan.title}</span>
            </div>
            <div className={`flex justify-between ${flexDirection()}`}>
              <span>{tDialog("duration")}:</span>
              <span>
                {tPlans("duration", { duration: plan.durationWeeks })}
              </span>
            </div>
            <div className={`flex justify-between ${flexDirection()}`}>
              <span>{tDialog("modules")}:</span>
              <span>
                {tDialog("moduleCount", { count: plan.modules.length })}
              </span>
            </div>
            {plan.price && (
              <div className={`flex justify-between ${flexDirection()}`}>
                <span>{tDialog("price")}:</span>
                <span>${plan.price}</span>
              </div>
            )}
          </div>
        </div>
        <DialogFooter className={isRtl ? "flex-row-reverse" : ""}>
          <Button
            variant="outline"
            onClick={onClose}
            className="cursor-pointer"
          >
            {t("cancel")}
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isLoading}
            className="cursor-pointer"
          >
            {isLoading ? tPlans("subscribing") : tDialog("confirmSubscription")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
