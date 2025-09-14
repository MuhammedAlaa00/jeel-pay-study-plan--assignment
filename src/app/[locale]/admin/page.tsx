"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AdminLogin } from "@/components/admin/admin-login";
import { AdminSearchFilters } from "@/components/admin/admin-search-filters";
import { PlanTable } from "@/components/admin/plan-table";
import { PlanDialog } from "@/components/admin/plan-dialog";
import { ErrorState } from "@/components/common/error-state";
import { Loader } from "@/components/common/loader";
import { Plan } from "@/lib/validations";
import { queryKeys } from "@/lib/react-query";
import { useQueryClient } from "@tanstack/react-query";
import {
  usePlans,
  usePlanTags,
  useCreatePlan,
  useUpdatePlan,
  useDeletePlan,
  useTogglePlanActivation,
} from "@/lib/hooks/use-plans";
import {
  useAuthVerify,
  useLogin,
  useLogout,
  useClearStorage,
} from "@/lib/hooks/use-auth";
import { useTranslations } from "next-intl";
export default function AdminPage() {
  const t = useTranslations("admin");
  const tCommon = useTranslations("common");
  const queryClient = useQueryClient();

  // Local state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);

  // React Query authentication hooks
  const { data: authData, isLoading: authLoading } = useAuthVerify();
  const loginMutation = useLogin();
  const logoutMutation = useLogout();
  // const clearStorageMutation = useClearStorage();

  const isAuthenticated = !!authData?.isAuthenticated;

  // React Query hooks - only fetch when authenticated
  const {
    data: plans,
    isLoading,
    error,
    refetch,
  } = usePlans(
    isAuthenticated ? searchQuery : undefined,
    isAuthenticated ? selectedTag : undefined
  );
  const { data: allTags } = usePlanTags();
  const createPlanMutation = useCreatePlan();
  const updatePlanMutation = useUpdatePlan();
  const deletePlanMutation = useDeletePlan();
  const toggleActivationMutation = useTogglePlanActivation();

  const handleSubmit = async (data: Plan) => {
    try {
      if (editingPlan) {
        await updatePlanMutation.mutateAsync({
          slug: editingPlan.slug,
          plan: data,
        });
      } else {
        await createPlanMutation.mutateAsync(data);
      }
      
      // Force a refetch after mutation completes
      await refetch();
      
      setEditingPlan(null);
      setShowCreateDialog(false);
    } catch (error) {
      // Error handling is done in the mutation hooks
      console.error("Plan submission error:", error);
    }
  };

  const handleEdit = (plan: Plan) => {
    setEditingPlan(plan);
    setShowCreateDialog(true);
  };

  const handleDelete = async (slug: string) => {
    toast(t("deleteConfirmation"), {
      action: {
        label: t("delete"),
        onClick: () => performDelete(slug),
      },
      cancel: {
        label: t("cancel"),
        onClick: () => {},
      },
    });
  };

  const performDelete = async (slug: string) => {
    try {
      await deletePlanMutation.mutateAsync(slug);
      // Manually update the UI by filtering out the deleted plan from plans
      if (plans) {
        const updatedPlans = plans.filter(plan => plan.slug !== slug);
        queryClient.setQueryData([queryKeys.plans.all, searchQuery, selectedTag], updatedPlans);
      }
    } catch (error) {
      // Error handling is done in the mutation hook
      console.error("Plan deletion error:", error);
    }
  };

  const handleLogin = async (username: string, password: string) => {
    await loginMutation.mutateAsync({ username, password });
  };

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
  };

  // const handleClearStorage = async () => {
  //   try {
  //     await clearStorageMutation.mutateAsync();
  //     refetch(); // Refresh the table
  //   } catch (error) {
  //     // Error handling is done in the mutation hook
  //     console.error("Clear storage error:", error);
  //   }
  // };

  const handleToggleActivation = async (slug: string, isActive: boolean) => {
    try {
      await toggleActivationMutation.mutateAsync({ slug, isActive });
      
      // Force a refetch after toggling activation
      await refetch();
    } catch (error) {
      // Error handling is done in the mutation hook
      console.error("Toggle activation error:", error);
    }
  };

  if (authLoading) {
    return <Loader fullScreen text="Loading..." />;
  }

  if (!isAuthenticated) {
    return (
      <div className="h-[calc(100vh-10rem)] flex items-center justify-center">
        <AdminLogin onLogin={handleLogin} isLoading={loginMutation.isPending} />
      </div>
    );
  }

  return (
    <div className="w-full max-w-none">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">{t("title")}</h1>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 w-full sm:w-auto">
          <Button
            onClick={() => {
              setEditingPlan(null);
              setShowCreateDialog(true);
            }}
            className="w-full sm:w-auto cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-2" />
            {t("createPlan")}
          </Button>
          {/* <Button
            variant="destructive"
            onClick={handleClearStorage}
            disabled={clearStorageMutation.isPending}
            className="w-full sm:w-auto cursor-pointer"
          >
            {clearStorageMutation.isPending ? "Clearing..." : "Clear Storage"}
          </Button> */}
          <Button
            variant="outline"
            onClick={handleLogout}
            className="w-full sm:w-auto cursor-pointer"
          >
            {tCommon("logout")}
          </Button>
        </div>
      </div>

      {error && (
        <ErrorState
          message={error.message || "An error occurred"}
          onRetry={() => refetch()}
        />
      )}

      {/* Only show filters if we have plans or are still loading */}
      {(isLoading || (!isLoading && plans && plans.length > 0)) && (
        <AdminSearchFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedTag={selectedTag}
          onTagSelect={setSelectedTag}
          allTags={allTags || []}
          className="mb-6"
        />
      )}

      <PlanTable
        plans={plans || []}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onToggleActivation={handleToggleActivation}
        isLoading={isLoading}
        isUpdating={updatePlanMutation.isPending}
        isDeleting={deletePlanMutation.isPending}
        isToggling={toggleActivationMutation.isPending}
      />

      <PlanDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        plan={editingPlan}
        onSubmit={handleSubmit}
        isLoading={createPlanMutation.isPending || updatePlanMutation.isPending}
      />
    </div>
  );
}
