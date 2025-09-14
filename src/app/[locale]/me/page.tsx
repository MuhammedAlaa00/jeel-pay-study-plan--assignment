"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useSubscriptions } from "@/lib/hooks/use-subscription";
import { usePlans } from "@/lib/hooks/use-plans";
import { useOptimisticProgress } from "@/lib/hooks/use-progress";
import { Plan, Subscription } from "@/lib/validations";
// import { useRtl } from "@/lib/i18n-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ModuleProgressItem } from "@/components/common/module-progress-item";
import { BookOpen, Clock, CheckCircle } from "lucide-react";
import Link from "next/link";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { useTranslations } from "next-intl";

export default function MySubscriptionPage() {
  const t = useTranslations("subscription");
  const tCommon = useTranslations("common");
  const tPlans = useTranslations("plans");

  // Fetch all subscriptions and all plans
  const { data: subscriptions, isLoading: subscriptionLoading, error: subscriptionError } = useSubscriptions();
  const { data: allPlans, isLoading: plansLoading } = usePlans();
  const { toggleProgress, isUpdating } = useOptimisticProgress();

  const loading = subscriptionLoading || plansLoading;

  if (loading) {
    return <LoadingSkeleton variant="details" />;
  }

  if (subscriptionError) {
    return (
      <div className="w-full max-w-none">
        <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6">
          {t("title")}
        </h1>
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">{subscriptionError.message}</p>
          <Button onClick={() => window.location.reload()}>
            {tCommon("retry")}
          </Button>
        </div>
      </div>
    );
  }

  if (
    !subscriptions ||
    !Array.isArray(subscriptions) ||
    subscriptions.length === 0
  ) {
    return (
      <div className="w-full max-w-none">
        <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6">
          {t("title")}
        </h1>
        <div className="text-center py-8">
          <BookOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {t("noActiveSubscriptions")}
          </h3>
          <p className="text-gray-600 mb-4">{t("noSubscriptionsMessage")}</p>
          <Link href="/plans">
            <Button>{tPlans("browsePlans")}</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Create a map of plans for easy lookup
  const plansMap = new Map<string, Plan>();
  if (allPlans) {
    allPlans.forEach((plan: Plan) => {
      plansMap.set(plan.slug, plan);
    });
  }

  return (
    <div className="w-full max-w-none">
      <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6">
        {t("title")}
      </h1>

      <div className="space-y-6">
        {subscriptions?.map((subscription: Subscription) => {
          const subPlan = plansMap.get(subscription.planId);

          if (!subPlan) return null;

          const progress: Record<string, boolean> = subscription.progress || {};
          const completedModules = Object.values(progress).filter((value: boolean) => Boolean(value)).length;

          const progressPercentage = Math.round(
            (completedModules / (subPlan.modules.length || 1)) * 100
          );

          return (
            <div
              key={subscription.id}
              className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 border rounded-lg p-4"
            >
              {/* Subscription Overview */}
              <div className="lg:col-span-2">
                <Card className="mb-4 sm:mb-6">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="text-lg sm:text-xl">
                        {subPlan.title}
                      </span>
                    </CardTitle>
                    <CardDescription className="text-sm">
                      {subPlan.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-2">
                        {subPlan.tags?.filter((tag): tag is string => tag !== undefined).map((tag: string) => (
                          <Badge
                            key={tag}
                            variant="secondary"
                            className="text-xs"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>{t("progress")}</span>
                          <span>
                            {t("modulesCompleted", {
                              completed: completedModules,
                              total: subPlan.modules.length,
                            })}
                          </span>
                        </div>
                        <Progress value={progressPercentage} className="h-2" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Module Progress */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg sm:text-xl">
                      {t("moduleProgress")}
                    </CardTitle>
                    <CardDescription className="text-sm">
                      {t("trackProgress")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 sm:space-y-4">
                      {subPlan.modules.map((module) => (
                        <ModuleProgressItem
                          key={module.id}
                          moduleId={module.id}
                          title={module.title}
                          lessonsCount={module.lessons?.length || 0}
                          isCompleted={progress[module.id] || false}
                          onToggle={(moduleId: string, currentCompleted: boolean) =>
                            toggleProgress(moduleId, currentCompleted, subscription.id)
                          }
                          isUpdating={isUpdating}
                          interactive={true}
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">{t("quickStats")}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-600">
                        {progressPercentage}%
                      </div>
                      <p className="text-sm text-gray-600">{t("complete")}</p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-sm">{t("completed")}</span>
                        </div>
                        <span className="font-medium">{completedModules}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <BookOpen className="w-4 h-4 text-blue-500" />
                          <span className="text-sm">{t("totalModules")}</span>
                        </div>
                        <span className="font-medium">
                          {subPlan.modules.length}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-orange-500" />
                          <span className="text-sm">{t("duration")}</span>
                        </div>
                        <span className="font-medium">
                          {tPlans("duration", {
                            duration: subPlan.durationWeeks,
                          })}
                        </span>
                      </div>
                    </div>

                    <Link href={`/plans/${subPlan.slug}`}>
                      <Button className="w-full">
                        {t("continueLearning")}
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
