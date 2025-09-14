import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Plan } from "@/lib/validations";
import { useRtl } from "@/lib/i18n-context";
import { useTranslations } from "next-intl";

interface PlanHeaderProps {
  plan: Plan;
}

export function PlanHeader({ plan }: PlanHeaderProps) {
  const t = useTranslations("common");
  const tPlans = useTranslations("plans");
  const { isRtl } = useRtl();
  return (
    <div className="mb-4 sm:mb-6">
      <Link
        href="/plans"
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-3 sm:mb-4 cursor-pointer"
      >
        <ArrowLeft className={`h-4 w-4 ${isRtl ? "ml-2" : "mr-2"}`} />
        {tPlans("backToPlans")}
      </Link>
      <div
        className={`flex flex-col sm:flex-row sm:items-start sm:justify-between mb-2 sm:mb-4 ${
          isRtl ? "sm:flex-row-reverse" : ""
        }`}
      >
        <h1 className="text-2xl sm:text-3xl font-bold">{plan.title}</h1>
        <Badge
          variant={plan.isActive ? "default" : "secondary"}
          className={`mt-2 sm:mt-0 ${isRtl ? "sm:mr-4" : "sm:ml-4"} w-fit`}
        >
          {plan.isActive ? t("active") : t("inactive")}
        </Badge>
      </div>
      <p className="text-sm sm:text-lg text-muted-foreground mb-3 sm:mb-4">
        {plan.description}
      </p>
      <div
        className={`flex flex-wrap gap-1 sm:gap-2 mb-4 ${
          isRtl ? "justify-end" : "justify-start"
        }`}
      >
        {plan.tags &&
          plan.tags.length > 0 &&
          plan.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
      </div>
    </div>
  );
}
