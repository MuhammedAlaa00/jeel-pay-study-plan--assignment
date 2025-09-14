"use client";

import { usePathname } from "next/navigation";
import Navigation from "./navigation";
import { useAuthVerify } from "@/lib/hooks/use-auth";

export default function ConditionalNavigation() {
  const pathname = usePathname();
  const { data: authData, isLoading } = useAuthVerify();
  
  // Hide navigation on admin page when not authenticated
  const isAdminPage = pathname === "/admin";
  const isAuthenticated = authData?.isAuthenticated;
  
  // Don't show navigation if:
  // 1. On admin page and not authenticated (showing login form)
  // 2. Still loading auth state on admin page
  if (isAdminPage && (!isAuthenticated || isLoading)) {
    return null;
  }
  
  return <Navigation />;
}
