"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";
import { useTranslations } from "next-intl";

export default function NotFound() {
  const t = useTranslations("common");

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      <h1 className="text-6xl font-bold text-primary mb-4">404</h1>
      <h2 className="text-2xl font-semibold mb-2">{t("pageNotFound")}</h2>
      <p className="text-muted-foreground mb-8 max-w-md">
        {t("pageNotFoundDescription")}
      </p>
      <Link href="/">
        <Button>
          <Home className="mr-2 h-4 w-4" />
          {t("backToHome")}
        </Button>
      </Link>
    </div>
  );
}
