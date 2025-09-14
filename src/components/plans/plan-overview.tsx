import { Clock, CheckCircle, DollarSign } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Plan } from "@/lib/validations";
import { useRtl } from "@/lib/i18n-context";
import { useTranslations } from "next-intl";
interface PlanOverviewProps {
  plan: Plan;
}
export function PlanOverview({ plan }: PlanOverviewProps) {
  // const t = useTranslations("plans");
  const tPlans = useTranslations("planOverview");
  const { isRtl } = useRtl();
  return (
    <Card>
      <CardHeader>
        <CardTitle>{tPlans("title")}</CardTitle>
        <CardDescription>{tPlans("description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="prose prose-sm max-w-none">
          <p
            className="text-sm sm:text-base leading-relaxed"
            dir={isRtl ? "rtl" : "ltr"}
          >
            {plan.description || tPlans("defaultDescription")}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 not-prose">
            <div className="bg-muted rounded-lg p-3 sm:p-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <h4 className="font-semibold text-sm">{tPlans("duration")}</h4>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {tPlans("durationWeeks", { weeks: plan.durationWeeks })}
              </p>
            </div>
            <div className="bg-muted rounded-lg p-3 sm:p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
                <h4 className="font-semibold text-sm">{tPlans("modules")}</h4>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {tPlans("modulesCount", { count: plan.modules.length })}
              </p>
            </div>
            {plan.price && (
              <div className="bg-muted rounded-lg p-3 sm:p-4">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <h4 className="font-semibold text-sm">
                    {tPlans("investment")}
                  </h4>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  {tPlans("price", { price: plan.price })}
                </p>
              </div>
            )}
            <div className="bg-muted rounded-lg p-3 sm:p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
                <h4 className="font-semibold text-sm">{tPlans("access")}</h4>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {tPlans("lifetimeAccess")}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
