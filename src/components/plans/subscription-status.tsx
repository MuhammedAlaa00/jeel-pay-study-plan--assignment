import { PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRtl } from "@/lib/i18n-context";
import { useTranslations } from "next-intl";

interface SubscriptionStatusProps {
  progressSummary: {
    completed: number;
    total: number;
    percentage: number;
  };
}

export function SubscriptionStatus({
  progressSummary,
}: SubscriptionStatusProps) {
  // const t = useTranslations("plans");
  const tSubscription = useTranslations("subscription");
  const { isRtl } = useRtl();
  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
      <div
        className={`flex flex-col ${
          isRtl ? "sm:flex-row-reverse" : "sm:flex-row"
        } sm:items-center justify-between gap-3`}
      >
        <div>
          <h3 className="font-semibold text-green-800 text-sm sm:text-base">
            {tSubscription("subscribed")}
          </h3>
          <p className="text-green-600 text-xs sm:text-sm">
            {tSubscription("progressStatus", {
              completed: progressSummary.completed,
              total: progressSummary.total,
              percentage: progressSummary.percentage,
            })}
          </p>
        </div>
        <Link href="/me">
          <Button
            variant="outline"
            size="sm"
            className="w-full sm:w-auto cursor-pointer"
          >
            <PlayCircle className={`h-4 w-4 ${isRtl ? "ml-2" : "mr-2"}`} />
            {tSubscription("continueLearning")}
          </Button>
        </Link>
      </div>
    </div>
  );
}
