import type { Metadata } from "next";
import Script from "next/script";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/playfair-display/800.css";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/noto-serif-devanagari/500.css";
import "@fontsource/noto-serif-devanagari/600.css";
import "@fontsource/noto-serif-devanagari/700.css";
import "./globals.css";
import { getSiteSettingsSafe } from "@/lib/settings";
import { ToastProvider } from "@/components/shared/ToastProvider";
import { PageViewTracker } from "@/components/shared/PageViewTracker";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettingsSafe();
  return {
    title: settings.seo.metaTitle || `${settings.siteTitle} | Swami Samarth Math, Sangli`,
    description: settings.seo.metaDescription || settings.description,
    keywords: settings.seo.keywords,
    icons: {
      icon: settings.faviconUrl || "/images/temple-emblem.svg",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettingsSafe();
  const primaryBright = settings.primaryColor || "#B71C1C";
  const secondary = settings.secondaryColor || "#F4B400";
  const analyticsId = settings.seo.analyticsId?.trim() || "";
  const validAnalyticsId =
    analyticsId && !analyticsId.includes("XXXX") && /^(G|UA|GTM)-[A-Z0-9-]+$/i.test(analyticsId)
      ? analyticsId
      : "";

  const themeVars = {
    "--sap-primary-bright": primaryBright,
    "--sap-secondary": secondary,
    ...(settings.themeMode === "Warm Ivory" ? { "--sap-ivory": "#FAF0DA" } : {}),
  } as React.CSSProperties;

  return (
    <html lang="en" style={themeVars}>
      <body
        className={`antialiased min-h-screen devotional-body-bg ${
          settings.fontFamily === "Poppins" ? "[&_h1]:font-sans [&_h2]:font-sans [&_h3]:font-sans" : ""
        }`}
      >
        {validAnalyticsId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${validAnalyticsId}`}
              strategy="afterInteractive"
            />
            <Script id="sap-gtag" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${validAnalyticsId}');`}
            </Script>
          </>
        )}
        <ToastProvider>
          <PageViewTracker />
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
