import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTranslations } from "next-intl";

export default function Home() {
  const t = useTranslations("home");
  // const tCommon = useTranslations("common");

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">{t("welcome")}</h1>
        <p className="text-xl text-muted-foreground mb-8">{t("description")}</p>
        <Link href="/plans">
          <Button size="lg" className="text-lg px-8 py-3 cursor-pointer">
            {t("browsePlans")}
          </Button>
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-12">
        <Card>
          <CardHeader>
            <CardTitle>📚 {t("comprehensiveCourses")}</CardTitle>
            <CardDescription>{t("comprehensiveCoursesDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {t("comprehensiveCoursesDetail")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>📊 {t("trackProgress")}</CardTitle>
            <CardDescription>{t("trackProgressDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {t("trackProgressDetail")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>🎯 {t("flexibleLearning")}</CardTitle>
            <CardDescription>{t("flexibleLearningDesc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {t("flexibleLearningDetail")}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="text-center">
        <h2 className="text-2xl font-semibold mb-4">{t("readyToStart")}</h2>
        <p className="text-muted-foreground mb-6">{t("joinThousands")}</p>
        <div className="flex justify-center gap-4">
          <Link href="/plans">
            <Button variant="default" className="cursor-pointer">
              {t("viewAllPlans")}
            </Button>
          </Link>
          <Link href="/me">
            <Button variant="outline" className="cursor-pointer">
              {t("mySubscription")}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
