"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlanHeader } from "@/components/plans/plan-header";
import { SubscriptionDialog } from "@/components/plans/subscription-dialog";
import { SubscriptionStatus } from "@/components/plans/subscription-status";
import { useSubscribe, useSubscriptions } from "@/lib/hooks/use-subscription";
import { usePlan } from "@/lib/hooks/use-plans";
import { useParams } from "next/navigation";
import { Subscription } from "@/lib/validations";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { ErrorState } from "@/components/common/error-state";
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { TabsList } from "@radix-ui/react-tabs";
import { PlanOverview } from "@/components/plans/plan-overview";
import { PlanModules } from "@/components/plans/plan-modules";
import { PlanFAQ } from "@/components/plans/plan-faq";
import { useTranslations } from "next-intl";
export default function PlanDetailsPage() {
  const t = useTranslations("plans");
  // const { isRtl } = useRtl();
  const params = useParams() as Record<string, string | string[]>;
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const [showSubscriptionDialog, setShowSubscriptionDialog] = useState(false);
  // Use React Query hooks for data fetching
  const { data: plan, isLoading, error } = usePlan(slug || "");
  const subscribeMutation = useSubscribe();
  const { data: subscriptions } = useSubscriptions();
  // Check if user is already subscribed to this plan
  const currentSubscription = subscriptions?.find(
    (sub: Subscription) => sub.planId === slug
  );
  const handleSubscribe = async () => {
    if (!plan) return;
    setShowSubscriptionDialog(false);
    subscribeMutation.mutate(plan.slug);
  };
  const handleRetry = () => {
    window.location.reload();
  };
  if (isLoading) {
    return <LoadingSkeleton variant="details" />;
  }
  if (error) {
    // Handle error with proper type
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return (
      <ErrorState
        title="Failed to load plan"
        message={errorMessage}
        onRetry={handleRetry}
      />
    );
  }
  if (!plan) {
    return <ErrorState title={t("notFound")} message={t("notFoundMessage")} />;
  }
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <PlanHeader plan={plan} />
        {currentSubscription ? (
          <SubscriptionStatus
            progressSummary={{
              completed: Object.values(
                currentSubscription.progress || {}
              ).filter(Boolean).length,
              total: plan?.modules.length || 0,
              percentage: plan?.modules.length
                ? Math.round(
                    (Object.values(currentSubscription.progress || {}).filter(
                      Boolean
                    ).length /
                      plan.modules.length) *
                      100
                  )
                : 0,
            }}
          />
        ) : plan.isActive ? (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <h3 className="font-semibold text-blue-800 text-base">
                  {t("readyToLearn")}
                </h3>
                <p className="text-blue-600 text-sm">{t("subscribeMessage")}</p>
              </div>
              <Button
                onClick={() => setShowSubscriptionDialog(true)}
                disabled={subscribeMutation.isPending}
                className="w-full sm:w-auto cursor-pointer"
              >
                {subscribeMutation.isPending
                  ? t("subscribing")
                  : t("subscribeNow")}
              </Button>
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
            <div
              className={`flex flex-col md:items-start items-center justify-between gap-3`}
            >
              <div>
                <h3 className="font-semibold text-gray-700 text-base">
                  {t("unavailable")}
                </h3>
                <p className="text-gray-600 text-sm">
                  {t("unavailableMessage")}
                </p>
              </div>
            </div>
          </div>
        )}
        <div
          className="flex flex-col lg:flex-row gap-6"
        >
          <div className="flex-1">
            <Tabs defaultValue="overview" className="mt-8">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">{t("overview")}</TabsTrigger>
                <TabsTrigger value="modules">{t("modules")}</TabsTrigger>
                <TabsTrigger value="faq">{t("faq")}</TabsTrigger>
              </TabsList>
              <TabsContent value="overview" className="mt-6">
                <PlanOverview plan={plan} />
              </TabsContent>
              <TabsContent value="modules" className="mt-6">
                <PlanModules
                  plan={plan}
                  isSubscribed={!!currentSubscription}
                  subscription={
                    currentSubscription
                      ? {
                          progress: currentSubscription.progress || {},
                        }
                      : undefined
                  }
                />
              </TabsContent>
              <TabsContent value="faq" className="mt-6">
                <PlanFAQ />
              </TabsContent>
            </Tabs>
          </div>
        </div>
        {plan && (
          <SubscriptionDialog
            plan={plan}
            isOpen={showSubscriptionDialog}
            onClose={() => setShowSubscriptionDialog(false)}
            onConfirm={() => handleSubscribe()}
            isLoading={subscribeMutation.isPending}
          />
        )}
      </div>
    </div>
  );
}
