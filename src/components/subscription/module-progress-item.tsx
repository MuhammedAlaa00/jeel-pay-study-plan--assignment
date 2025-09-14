import { CheckCircle, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";

interface Module {
  id: string;
  title: string;
  lessons: string[];
}

interface ModuleProgressItemProps {
  module: Record<string, unknown> & Module;
  isCompleted: boolean;
  onToggleCompletion: (moduleId: string, completed: boolean) => void;
  isUpdating?: boolean;
}

export function ModuleProgressItem({
  module,
  isCompleted,
  onToggleCompletion,
  isUpdating = false,
}: ModuleProgressItemProps) {
  const t = useTranslations("common");
  return (
    <div className="border rounded-lg p-3 sm:p-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
        <h4 className="font-medium text-sm sm:text-base">{module.title}</h4>
        <div className="flex items-center gap-2">
          <Badge
            variant={isCompleted ? "default" : "secondary"}
            className="w-fit text-xs"
          >
            {isCompleted ? t("completed") : t("inProgress")}
          </Badge>
          <Button
            variant={isCompleted ? "default" : "outline"}
            size="sm"
            onClick={() => onToggleCompletion(module.id, !isCompleted)}
            disabled={isUpdating}
            className="cursor-pointer"
          >
            {isUpdating ? (
              <span className="flex items-center gap-2">
                <div className="w-5 h-5 border border-current border-t-transparent rounded-full animate-spin" />
                {t("updating")}...
              </span>
            ) : isCompleted ? (
              <span className="flex items-center gap-2">
                <CheckCircle className="h-3 w-3" />
                {t("completed")}
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <PlayCircle className="h-3 w-3" />
                {t("markComplete")}
              </span>
            )}
          </Button>
        </div>
      </div>
      {/* <div className="text-xs sm:text-sm text-muted-foreground">
        {module.lessons.length} lessons
      </div> */}
    </div>
  );
}
