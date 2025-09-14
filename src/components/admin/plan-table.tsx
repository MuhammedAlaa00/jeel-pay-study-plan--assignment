import { Edit, Trash2, Power, PowerOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocale, useTranslations } from "next-intl";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plan } from "@/lib/validations";

interface PlanTableProps {
  plans: Plan[];
  onEdit: (plan: Plan) => void;
  onDelete: (planId: string) => void;
  onToggleActivation: (slug: string, isActive: boolean) => void;
  isLoading?: boolean;
  isUpdating?: boolean;
  isDeleting?: boolean;
  isToggling?: boolean;
}

export function PlanTable({
  plans,
  onEdit,
  onDelete,
  onToggleActivation,
  isLoading = false,
  isUpdating = false,
  isDeleting = false,
  isToggling = false,
}: PlanTableProps) {
  const locale = useLocale();
  const t = useTranslations("admin");
  const tCommon = useTranslations("common");
  const tPlans = useTranslations("plans");
  if (isLoading) {
    return (
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Tags</TableHead>
              <TableHead>Modules</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(3)].map((_, index) => (
              <TableRow key={index}>
                <TableCell>
                  <div className="h-4 bg-muted rounded animate-pulse" />
                </TableCell>
                <TableCell>
                  <div className="h-6 bg-muted rounded animate-pulse w-16" />
                </TableCell>
                <TableCell>
                  <div className="h-4 bg-muted rounded animate-pulse w-16" />
                </TableCell>
                <TableCell>
                  <div className="h-4 bg-muted rounded animate-pulse w-12" />
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <div className="h-6 bg-muted rounded animate-pulse w-16" />
                    <div className="h-6 bg-muted rounded animate-pulse w-12" />
                  </div>
                </TableCell>
                <TableCell>
                  <div className="h-4 bg-muted rounded animate-pulse w-8" />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex gap-2 justify-end">
                    <div className="h-8 bg-muted rounded animate-pulse w-16" />
                    <div className="h-8 bg-muted rounded animate-pulse w-16" />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  if (plans.length === 0) {
    return (
      <div className="border rounded-lg p-8 text-center flex items-center justify-center h-[50vh]">
        <p className="text-muted-foreground">{t("noPlansFound")}</p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg relative">
      {(isUpdating || isDeleting) && (
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-lg">
          <div className="flex items-center gap-2 bg-background border rounded-lg px-4 py-2 shadow-lg">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
            <span className="text-sm font-medium">
              {isUpdating ? t("updating") : t("deleting")}
            </span>
          </div>
        </div>
      )}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className={locale === "ar" ? "text-right" : "text-left"}>
              {tCommon("tableTitle")}
            </TableHead>
            <TableHead className={locale === "ar" ? "text-right" : "text-left"}>
              {tCommon("tableStatus")}
            </TableHead>
            <TableHead className={locale === "ar" ? "text-right" : "text-left"}>
              {tCommon("tableDuration")}
            </TableHead>
            <TableHead className={locale === "ar" ? "text-right" : "text-left"}>
              {tCommon("tablePrice")}
            </TableHead>
            <TableHead className={locale === "ar" ? "text-right" : "text-left"}>
              {tCommon("tableTags")}
            </TableHead>
            <TableHead className={locale === "ar" ? "text-right" : "text-left"}>
              {tCommon("tableModules")}
            </TableHead>
            <TableHead className="text-center">
              {tCommon("tableActions")}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {plans.map((plan) => (
            <TableRow key={plan.slug}>
              <TableCell>
                <div>
                  <div className="font-medium">{plan.title}</div>
                  <div className="text-sm text-muted-foreground truncate max-w-xs">
                    {plan.description}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant={plan.isActive ? "default" : "secondary"}>
                  {plan.isActive ? tCommon("active") : tCommon("inactive")}
                </Badge>
              </TableCell>
              <TableCell>
                {tPlans("duration", { duration: plan.durationWeeks })}
              </TableCell>
              <TableCell>
                {plan.price ? `$${plan.price}` : tPlans("free")}
              </TableCell>
              <TableCell>
                <div
                  className={`flex flex-wrap gap-1 max-w-xs ${
                    locale === "ar" ? "justify-end" : "justify-start"
                  }`}
                >
                  {plan.tags.slice(0, 2).map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {plan.tags.length > 2 && (
                    <Badge variant="outline" className="text-xs">
                      +{plan.tags.length - 2}
                    </Badge>
                  )}
                </div>
              </TableCell>
              <TableCell>{plan.modules.length}</TableCell>
              <TableCell className="text-center">
                <div
                  className={`flex gap-2 ${
                    locale === "ar" ? "justify-start" : "justify-end"
                  }`}
                >
                  <Button
                    variant="outline"
                    size="sm"
                    className="cursor-pointer"
                    onClick={() =>
                      onToggleActivation(plan.slug, !plan.isActive)
                    }
                    disabled={isToggling}
                  >
                    {plan.isActive ? (
                      <PowerOff className="h-4 w-4" />
                    ) : (
                      <Power className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(plan)}
                    disabled={isUpdating || isDeleting}
                    className="cursor-pointer"
                  >
                    <Edit
                      className={`h-4 w-4 ${locale === "ar" ? "ml-1" : "mr-1"}`}
                    />{" "}
                    {tCommon("edit")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(plan.slug)}
                    disabled={isUpdating || isDeleting}
                    className="text-destructive hover:text-destructive cursor-pointer"
                  >
                    <Trash2
                      className={`h-4 w-4 ${locale === "ar" ? "ml-1" : "mr-1"}`}
                    />{" "}
                    {tCommon("delete")}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
