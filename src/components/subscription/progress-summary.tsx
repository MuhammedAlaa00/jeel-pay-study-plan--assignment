import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface ProgressSummaryProps {
  completedModules: number;
  totalModules: number;
  tags?: string[];
}

export function ProgressSummary({ completedModules, totalModules, tags = [] }: ProgressSummaryProps) {
  const progressPercentage = totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0;

  return (
    <div className="space-y-4">
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium">Overall Progress</span>
          <span className="text-sm text-muted-foreground">
            {completedModules} of {totalModules} modules completed
          </span>
        </div>
        <Progress value={progressPercentage} className="h-2" />
      </div>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1 sm:gap-2">
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
