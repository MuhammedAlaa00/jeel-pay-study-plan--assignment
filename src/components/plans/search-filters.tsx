import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useRtl } from "@/lib/i18n-context";
import { useTranslations } from "next-intl";

interface SearchFiltersProps {
  searchQuery: string;
  selectedTag: string;
  allTags: string[];
  onSearchChange: (query: string) => void;
  onTagSelect: (tag: string) => void;
  onClearFilters: () => void;
  isLoading?: boolean;
}

export function SearchFilters({
  searchQuery,
  selectedTag,
  allTags,
  onSearchChange,
  onTagSelect,
  onClearFilters,
  isLoading = false,
}: SearchFiltersProps) {
  const t = useTranslations("plans");
  const { isRtl, flexDirection } = useRtl();
  
  return (
    <div className="space-y-4 mb-6">
      {/* Search Input */}
      <div className="relative">
        <Search className={`absolute ${isRtl ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4`} />
        <Input
          placeholder={t('searchPlaceholder')}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className={`${isRtl ? 'pr-10' : 'pl-10'} w-full`}
          dir={isRtl ? 'rtl' : 'ltr'}
        />
      </div>

      {/* Tag Filters */}
      <div className={`flex flex-wrap gap-2`}>
        <Button
          variant={selectedTag ? "outline" : "default"}
          onClick={onClearFilters}
          size="sm"
          className="text-xs sm:text-sm cursor-pointer"
          disabled={isLoading}
        >
          {t('allPlans')}
        </Button>
        
        {isLoading ? (
          // Tag loading skeletons
          <>
            {Array.from({ length: 13 }).map((_, i) => (
              <div 
                key={i} 
                className="h-10 w-16 sm:w-20 bg-muted animate-pulse rounded-md"
              />
            ))}
          </>
        ) : (
          // Actual tags
          allTags.map((tag) => (
            <Button
              key={tag}
              variant={selectedTag === tag ? "default" : "outline"}
              onClick={() => onTagSelect(selectedTag === tag ? "" : tag)}
              size="sm"
              className="text-xs sm:text-sm cursor-pointer"
            >
              {tag}
            </Button>
          ))
        )}
      </div>

      {/* Active Filters */}
      {(searchQuery || selectedTag) && (
        <div className={`flex items-center gap-2 ${flexDirection()}`}>
          <span className="text-sm text-muted-foreground">
            {t('activeFilters')}:
          </span>
          {searchQuery && (
            <Badge variant="secondary">{t('searchFilter')}: &quot;{searchQuery}&quot;</Badge>
          )}
          {selectedTag && (
            <Badge variant="secondary">{t('tagFilter')}: {selectedTag}</Badge>
          )}
          <Button variant="ghost" size="sm" onClick={onClearFilters} className="cursor-pointer">
            {t('clearAll')}
          </Button>
        </div>
      )}
    </div>
  );
}
