import { Clock, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRtl } from "@/lib/i18n-context";
import { useTranslations } from "next-intl";

interface SubscriptionStatsProps {
  progressPercentage: number;
  completedModules: number;
  totalModules: number;
  durationWeeks?: number;
  price?: number;
}

export function SubscriptionStats({
  progressPercentage,
  completedModules,
  totalModules,
  durationWeeks,
  price,
}: SubscriptionStatsProps) {
  const tSubscription = useTranslations("subscription");
  const tPlans = useTranslations("plans");
  const { flexDirection } = useRtl();
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg sm:text-xl">
          {tSubscription("quickStats")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 sm:space-y-4">
          <div>
            <p className="text-xs sm:text-sm font-medium">
              {tSubscription("progress")}
            </p>
            <p className="text-lg sm:text-xl font-bold">
              {progressPercentage}%
            </p>
          </div>
          <div>
            <p className="text-xs sm:text-sm font-medium">
              {tSubscription("modulesCompleted", {
                completed: completedModules,
                total: totalModules,
              })}
            </p>
            <p className="text-lg sm:text-xl font-bold">
              {completedModules} / {totalModules}
            </p>
          </div>
          {durationWeeks && (
            <div
              className={`flex items-center gap-2 text-xs sm:text-sm text-muted-foreground ${flexDirection()}`}
            >
              <Clock className="h-4 w-4" />
              <span>{tPlans("duration", { duration: durationWeeks })}</span>
            </div>
          )}
          {price && (
            <div
              className={`flex items-center gap-2 text-xs sm:text-sm text-muted-foreground ${flexDirection()}`}
            >
              <DollarSign className="h-4 w-4" />
              <span>${price}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
