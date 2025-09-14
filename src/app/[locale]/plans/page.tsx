"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { usePlans, usePlanTags } from "@/lib/hooks/use-plans";
import { ErrorState } from "@/components/common/error-state";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { EmptyState } from "@/components/common/empty-state";
import { PlanCard } from "@/components/plans/plan-card";
import { SearchFilters } from "@/components/plans/search-filters";
import { useTranslations } from "next-intl";

export default function PlansPage() {
  const t = useTranslations("plans");
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Initialize state from URL params
  const [searchQuery, setSearchQuery] = useState(searchParams?.get("search") || "");
  const [selectedTag, setSelectedTag] = useState(searchParams?.get("tag") || "");

  // Use React Query hooks
  const {
    data: plans = [],
    isLoading: loading,
    error,
  } = usePlans(searchQuery, selectedTag);
  const { data: allTags = [], isLoading: tagsLoading } = usePlanTags();

  // Update URL when filters change
  const updateURL = (search: string, tag: string) => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (tag) params.set("tag", tag);
    
    const queryString = params.toString();
    const newURL = queryString ? `/plans?${queryString}` : "/plans";
    router.push(newURL, { scroll: false });
  };

  // Handle search query change
  const handleSearchChange = (search: string) => {
    setSearchQuery(search);
    updateURL(search, selectedTag);
  };

  // Handle tag selection change
  const handleTagSelect = (tag: string) => {
    setSelectedTag(tag);
    updateURL(searchQuery, tag);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedTag("");
    router.push("/plans", { scroll: false });
  };

  if (error) {
    return (
      <ErrorState
        message={error.message}
        onRetry={() => window.location.reload()}
      />
    );
  }

  return (
    <div className="w-full max-w-none">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2 sm:mb-4">
          {t("title")}
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mb-4 sm:mb-6">
          {t("description")}
        </p>

        {/* Only show filters if we have plans or are still loading */}
        {(loading || (!loading && plans.length > 0)) && (
          <SearchFilters
            searchQuery={searchQuery}
            selectedTag={selectedTag}
            allTags={allTags}
            onSearchChange={handleSearchChange}
            onTagSelect={handleTagSelect}
            onClearFilters={clearFilters}
            isLoading={tagsLoading}
          />
        )}
      </div>

      {/* Plans Grid */}
      {loading ? (
        <LoadingSkeleton variant="card" count={6} />
      ) : plans.length === 0 ? (
        <EmptyState
          title={t("notFound")}
          description={t("notFoundMessage")}
          actionLabel={t("allPlans")}
          onAction={clearFilters}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {plans.map((plan) => (
            <PlanCard key={plan.slug} plan={plan} />
          ))}
        </div>
      )}

      {/* Results Summary */}
      {/* {!loading && plans.length > 0 && (
        <div className="mt-8 text-center text-sm text-muted-foreground">
          Showing {plans.length} plan{plans.length !== 1 ? "s" : ""}
          {searchQuery && ` matching "${searchQuery}"`}
          {selectedTag && ` tagged with "${selectedTag}"`}
        </div>
      )} */}
    </div>
  );
}
