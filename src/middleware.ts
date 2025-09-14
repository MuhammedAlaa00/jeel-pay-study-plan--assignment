import { NextRequest, NextResponse } from "next/server";

const LOCALES = {
  ENGLISH: "en",
  ARABIC: "ar",
} as const;

type Locale = (typeof LOCALES)[keyof typeof LOCALES];

export function middleware(request: NextRequest) {
  // Get locale from cookie or localStorage header
  let locale: Locale = LOCALES.ENGLISH;

  // Check if there's a locale cookie
  const localeCookie = request.cookies.get("locale");
  if (
    localeCookie &&
    Object.values(LOCALES).includes(localeCookie.value as Locale)
  ) {
    locale = localeCookie.value as Locale;
  } else {
    // Check if there's a localStorage value passed via header (from client)
    const localeHeader = request.headers.get("x-locale");
    if (
      localeHeader &&
      Object.values(LOCALES).includes(localeHeader as Locale)
    ) {
      locale = localeHeader as Locale;
    } else {
      // Try to detect from Accept-Language header
      const acceptLanguage = request.headers.get("accept-language");
      if (acceptLanguage && acceptLanguage.includes("ar")) {
        locale = LOCALES.ARABIC;
      }
    }
  }
  
  // Check if the URL already includes a locale
  const pathname = request.nextUrl.pathname;
  const pathnameHasLocale = Object.values(LOCALES).some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  // If the pathname doesn't have a locale, redirect to the locale path
  if (!pathnameHasLocale) {
    // Create a new URL with the locale
    const newUrl = new URL(`/${locale}${pathname}`, request.url);
    newUrl.search = request.nextUrl.search;
    
    // Return a redirect response
    const response = NextResponse.redirect(newUrl);
    
    // Set the locale cookie
    response.cookies.set("locale", locale, {
      httpOnly: false, // Allow client-side access
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365, // 1 year
      path: "/",
    });
    
    // Add locale to headers for server components
    response.headers.set("x-locale", locale);
    
    return response;
  }
  
  // For paths that already have a locale, just pass through
  const response = NextResponse.next();
  
  // Set the locale cookie if it's not already set or if it's different
  if (!localeCookie || localeCookie.value !== locale) {
    response.cookies.set("locale", locale, {
      httpOnly: false, // Allow client-side access
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365, // 1 year
      path: "/",
    });
  }

  // Add locale to headers for server components
  response.headers.set("x-locale", locale);

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
