import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plan } from "@/lib/validations";
// import { useRtl } from "@/lib/i18n-context";
import { useTranslations } from "next-intl";

interface PlanCardProps {
  plan: Plan;
}

export function PlanCard({ plan }: PlanCardProps) {
  const tPlans = useTranslations("plans");
  const tCommon = useTranslations("common");
  // const { flexDirection, isRtl } = useRtl();
  
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div
          className={`flex justify-between items-start gap-2 mb-2`}
        >
          <CardTitle className="text-lg sm:text-xl line-clamp-2 flex-1">
            {plan.title}
          </CardTitle>
          <Badge
            variant={plan.isActive ? "default" : "secondary"}
            className="shrink-0"
          >
            {plan.isActive ? tCommon("active") : tCommon("inactive")}
          </Badge>
        </div>
        <CardDescription className="text-sm line-clamp-3">
          {plan.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <div
          className={`flex flex-wrap gap-1 sm:gap-2 mb-3 sm:mb-4`}
        >
          {plan.tags &&
            plan.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          {plan.tags && plan.tags.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{plan.tags.length - 3}
            </Badge>
          )}
        </div>
        <div
          className={`flex justify-between items-center mb-3 sm:mb-4 text-xs sm:text-sm text-muted-foreground`}
        >
          <span>{tPlans("duration", { duration: plan.durationWeeks })}</span>
          {plan.price ? (
            <span>${plan.price}</span>
          ) : (
            <span>{tPlans("free")}</span>
          )}
        </div>
        <Link href={`/plans/${plan.slug}`}>
          <Button className="w-full text-sm cursor-pointer">
            {tPlans("viewDetails")}
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
