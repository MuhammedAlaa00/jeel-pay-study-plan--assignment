import Link from "next/link";
import { useTranslations } from "next-intl";
import { useRtl } from "@/lib/rtl-utils";
import { LanguageSwitcher } from "./language-switcher";

export function Navigation() {
  const t = useTranslations("common");
  const { flexDirection } = useRtl();

  return (
    <nav className="bg-white shadow-sm">
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          <div className={`flex items-center space-x-4 ${flexDirection()}`}>
            <Link href="/" className="text-lg font-bold text-blue-600">
              {t("home")}
            </Link>
            <Link href="/plans" className="text-gray-600 hover:text-blue-600">
              {t("plans")}
            </Link>
            <Link href="/me" className="text-gray-600 hover:text-blue-600">
              {t("myPlans")}
            </Link>
          </div>
          <div className="flex items-center space-x-2">
            <LanguageSwitcher />
          </div>
        </div>
      </div>
    </nav>
  );
}
