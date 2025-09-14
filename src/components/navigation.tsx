"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useRtl } from "@/lib/i18n-context";
import { LanguageSwitcher } from "./common/language-switcher";
import { useTranslations } from "next-intl";
import { useAuthVerify } from "@/lib/hooks/use-auth";
const Navigation = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [hasAdminToken, setHasAdminToken] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const tNavigation = useTranslations("navigation");
  const tCommon = useTranslations("common");
  const { data: authData, isLoading } = useAuthVerify();
  const { isRtl, flexDirection } = useRtl();
  // Check if user is on admin page and not authenticated
  const isAdminPage = pathname === "/admin";
  const isAuthenticated = authData?.isAuthenticated;
  const shouldHideNavItems = isAdminPage && (!isAuthenticated || isLoading);
  // Check for admin-token cookie on component mount
  useEffect(() => {
    const checkAdminToken = () => {
      const cookies = document.cookie.split(";");
      const adminTokenCookie = cookies.find((cookie) =>
        cookie.trim().startsWith("admin-token=")
      );
      setHasAdminToken(!!adminTokenCookie);
    };
    checkAdminToken();
    setIsMounted(true);
    // Set up an interval to check for cookie changes
    const intervalId = setInterval(checkAdminToken, 2000);
    return () => clearInterval(intervalId);
  }, []); // Only run on mount
  // Define base navigation items
  const baseNavItems = [{ href: "/plans", label: tNavigation("plans") }];
  // Add My Plans for all users
  const myPlansItem = { href: "/me", label: tNavigation("myPlans") };
  // Add Admin link only if admin token is present
  const adminItem = { href: "/admin", label: tNavigation("admin") };
  // Add Login link if not authenticated - using common translation to avoid issues
  const loginItem = { href: "/admin", label: tCommon("login") };
  // Construct nav items based on authentication status
  const navItems = [...baseNavItems];
  // Always show My Plans
  navItems.push(myPlansItem);
  // Only modify navigation items on client-side after mounting
  if (isMounted) {
    // Show Admin link if authenticated or has admin token
    if (isAuthenticated || hasAdminToken) {
      navItems.push(adminItem);
    } else if (!isAdminPage) {
      // Show Login link if not on admin page and not authenticated
      navItems.push(loginItem);
    }
  }
  return (
    <nav className="border-b bg-background sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link
            href="/"
            className="text-lg sm:text-xl font-bold cursor-pointer"
          >
            <span suppressHydrationWarning>{tCommon("appName")}</span>
          </Link>
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            {!shouldHideNavItems && (
              <div
                className={`flex items-center ${
                  isRtl
                    ? "space-x-reverse space-x-2 lg:space-x-4"
                    : "space-x-2 lg:space-x-4"
                } ${flexDirection()}`}
              >
                {navItems.map((item) => {
                  // Improved active state detection for localized routes
                  const isActive = pathname
                    ? (() => {
                        // Extract the path without locale prefix (e.g., /ar/plans -> /plans)
                        const pathParts = pathname.split("/");
                        const pathWithoutLocale =
                          pathParts.length > 2
                            ? `/${pathParts.slice(2).join("/")}`
                            : "/";
                        // Check if the current path (without locale) matches the nav item href
                        return (
                          pathWithoutLocale === item.href ||
                          (pathWithoutLocale.startsWith(item.href) &&
                            item.href !== "/") ||
                          (item.href === "/admin" &&
                            pathWithoutLocale.includes("admin"))
                        );
                      })()
                    : false;
                  return (
                    <Link key={item.href} href={item.href}>
                      <Button
                        variant={isActive ? "default" : "ghost"}
                        size="sm"
                        className={`text-sm cursor-pointer transition-all ${
                          isActive
                            ? "bg-primary text-primary-foreground font-bold"
                            : ""
                        }`}
                      >
                        <span suppressHydrationWarning>{item.label}</span>
                      </Button>
                    </Link>
                  );
                })}
              </div>
            )}
            <LanguageSwitcher />
          </div>
          {/* Mobile Menu Button */}
          {!shouldHideNavItems && (
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden cursor-pointer"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          )}
        </div>
        {/* Mobile Navigation */}
        {isOpen && !shouldHideNavItems && (
          <div className="md:hidden border-t bg-background">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navItems.map((item) => {
                // Improved active state detection for localized routes - same as desktop
                const isActive = pathname
                  ? (() => {
                      // Extract the path without locale prefix (e.g., /ar/plans -> /plans)
                      const pathParts = pathname.split("/");
                      const pathWithoutLocale =
                        pathParts.length > 2
                          ? `/${pathParts.slice(2).join("/")}`
                          : "/";
                      // Check if the current path (without locale) matches the nav item href
                      return (
                        pathWithoutLocale === item.href ||
                        (pathWithoutLocale.startsWith(item.href) &&
                          item.href !== "/") ||
                        (item.href === "/admin" &&
                          pathWithoutLocale.includes("admin"))
                      );
                    })()
                  : false;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                  >
                    <Button
                      variant={isActive ? "default" : "ghost"}
                      size="sm"
                      className={`w-full justify-start text-sm cursor-pointer ${
                        isActive
                          ? "bg-primary text-primary-foreground font-bold"
                          : ""
                      }`}
                    >
                      <span suppressHydrationWarning>{item.label}</span>
                    </Button>
                  </Link>
                );
              })}
            </div>
            {/* Language Switcher - Mobile */}
            <div className="pb-3 px-2">
              <LanguageSwitcher />
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};
export default Navigation;
