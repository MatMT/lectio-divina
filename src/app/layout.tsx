import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { ServiceWorker } from "@/components/service-worker";
import { APPEARANCE_SCRIPT } from "@/features/appearance/appearance-model";
import { WATCH_SCRIPT } from "@/features/watch/detect-watch";
import { WELCOME_SCRIPT } from "@/features/welcome/welcome-model";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  applicationName: "Lectio Divina",
  alternates: { canonical: "/" },
  // La imagen sale de opengraph-image.jpg.
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Lectio Divina",
    locale: "es_419",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION },
  appleWebApp: { capable: true, title: "Lectio", statusBarStyle: "default" },
  other: {
    "apple-mobile-web-app-capable": "yes",
    // Sin esto, el Apple Watch finge 320 px de ancho y encoge la página.
    "disabled-adaptations": "watch",
  },
  formatDetection: { telephone: false, date: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#12100e",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${inter.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: APPEARANCE_SCRIPT + WATCH_SCRIPT + WELCOME_SCRIPT }}
        />
      </head>
      <body>
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
