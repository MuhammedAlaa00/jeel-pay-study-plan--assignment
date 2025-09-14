import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRtl } from "@/lib/i18n-context";
import { useTranslations } from "next-intl";

interface AdminSearchFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedTag: string;
  onTagSelect: (tag: string) => void;
  allTags: string[];
  className?: string;
}

export function AdminSearchFilters({
  searchQuery,
  onSearchChange,
  selectedTag,
  onTagSelect,
  allTags,
  className = "",
}: AdminSearchFiltersProps) {
  const t = useTranslations("admin");
  const { isRtl, flexDirection } = useRtl();

  const clearFilters = () => {
    onSearchChange("");
    onTagSelect("");
  };

  const hasActiveFilters = searchQuery || selectedTag;

  return (
    <div className={`space-y-4 ${className}`}>
      <div
        className={`flex flex-col sm:flex-row gap-4 ${
          isRtl ? "sm:flex-row-reverse" : ""
        }`}
      >
        <div className="relative flex-1">
          <Search
            className={`absolute ${
              isRtl ? "right-3" : "left-3"
            } top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground`}
          />
          <Input
            placeholder={t("searchPlansPlaceholder")}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className={`${isRtl ? "pr-10" : "pl-10"}`}
            dir={isRtl ? "rtl" : "ltr"}
          />
        </div>

        {hasActiveFilters && (
          <Button variant="outline" onClick={clearFilters} className="shrink-0">
            <X className={`h-4 w-4 ${isRtl ? "ml-2" : "mr-2"}`} />
            {t("clearFilters")}
          </Button>
        )}
      </div>

      {allTags.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">
            {t("filterByTags")}:
          </p>
          <div
            className={`flex flex-wrap gap-2 ${
              isRtl ? "justify-end" : "justify-start"
            }`}
          >
            {allTags.map((tag) => (
              <Badge
                key={tag}
                variant={selectedTag === tag ? "default" : "secondary"}
                className="cursor-pointer hover:bg-primary/80"
                onClick={() => onTagSelect(selectedTag === tag ? "" : tag)}
              >
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {hasActiveFilters && (
        <div className={`flex flex-wrap gap-2 items-center ${flexDirection()}`}>
          <span className="text-sm text-muted-foreground">
            {t("activeFilters")}:
          </span>
          {searchQuery && (
            <Badge variant="outline" className="gap-1">
              {t("searchLabel")}: {searchQuery}
              <X
                className={`h-3 w-3 cursor-pointer ${isRtl ? "mr-1" : "ml-1"}`}
                onClick={() => onSearchChange("")}
              />
            </Badge>
          )}
          {selectedTag && (
            <Badge variant="outline" className="gap-1">
              {t("tagLabel")}: {selectedTag}
              <X
                className={`h-3 w-3 cursor-pointer ${isRtl ? "mr-1" : "ml-1"}`}
                onClick={() => onTagSelect("")}
              />
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}
