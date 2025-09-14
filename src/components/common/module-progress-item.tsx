import { useState } from "react";
import { CheckCircle, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useRtl } from "@/lib/i18n-context";
import { useTranslations } from "next-intl";

interface ModuleProgressItemProps {
  moduleId: string;
  title: string;
  lessonsCount: number;
  isCompleted: boolean;
  onToggle: (moduleId: string, currentCompleted: boolean) => void;
  isUpdating?: boolean;
  interactive?: boolean;
}

export function ModuleProgressItem({
  moduleId,
  title,
  // lessonsCount,
  isCompleted,
  onToggle,
  isUpdating = false,
  interactive = true,
}: ModuleProgressItemProps) {
  const t = useTranslations("common");
  const { isRtl } = useRtl();
  const [isOptimistic, setIsOptimistic] = useState(false);

  const handleCheckboxToggle = () => {
    if (!interactive || isUpdating) return;

    setIsOptimistic(true);
    onToggle(moduleId, isCompleted);

    // Reset optimistic state after a short delay
    setTimeout(() => setIsOptimistic(false), 1000);
  };

  const handleClickToggle = () => {
    if (!interactive || isUpdating) return;

    setIsOptimistic(true);
    onToggle(moduleId, isCompleted);

    // Reset optimistic state after a short delay
    setTimeout(() => setIsOptimistic(false), 1000);
  };

  return (
    <div
      className={`flex items-center justify-between p-3 rounded-lg group transition-all duration-200 ${
        interactive ? "hover:bg-gray-50 cursor-pointer" : ""
      } ${isOptimistic ? "bg-blue-50" : ""}`}
    >
      <div className="flex items-center space-x-3">
        {interactive ? (
          <Checkbox
            checked={isCompleted}
            onCheckedChange={() => handleCheckboxToggle()}
            disabled={isUpdating}
            className="w-5 h-5"
          />
        ) : (
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center ${
              isCompleted ? "bg-green-500 text-white" : "bg-gray-200"
            }`}
          >
            {isCompleted ? (
              <CheckCircle className="w-4 h-4" />
            ) : (
              <Circle className="w-4 h-4 text-gray-400" />
            )}
          </div>
        )}
        <div
          onClick={interactive ? handleClickToggle : undefined}
          className="flex-1"
        >
          <h4
            className={`font-medium ${
              interactive ? "group-hover:text-gray-800" : ""
            }`}
          >
            {title}
          </h4>
          {/* <p className="text-sm text-gray-600">
            {t('common.lessonsCount', { count: lessonsCount })}
          </p> */}
        </div>
      </div>
      <div
        className={`flex items-center ${
          isRtl ? "space-x-reverse" : "space-x-2"
        }`}
      >
        {isUpdating && (
          <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        )}
        <Badge variant={isCompleted ? "default" : "secondary"}>
          {isCompleted ? t("completed") : t("inProgress")}
        </Badge>
      </div>
    </div>
  );
}
