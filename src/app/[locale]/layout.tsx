export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import React from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/navigation";
import { Providers } from "@/components/providers";
import { NextIntlClientProvider } from "next-intl";
import { headers } from "next/headers";
import { getMessages } from "next-intl/server";
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
export const metadata: Metadata = {
  title: "Study Plans Assignment",
  description: "A comprehensive study plans application",
};
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const hdrs = await headers();
  const locale = hdrs.get("x-locale") || "en";
  const messages = await getMessages({ locale });

  return (
    <html
      lang={locale}
      dir={`${locale == "en" ? "ltr" : "rtl"}`}
      // This prevents hydration warnings caused by browser extensions that modify the HTML
      // before React hydration (e.g., extensions adding attributes like "foxified")
      suppressHydrationWarning={true}
    >
      <body
        suppressHydrationWarning={true}
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>
            <Navigation />
            <main className="min-h-screen bg-background pt-0">
              <div className="container mx-auto px-4 py-4 sm:py-6 lg:py-8 max-w-7xl">
                {children}
              </div>
            </main>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
