import type { Metadata, Viewport } from "next";
import dynamic from "next/dynamic";
import localFont from "next/font/local";
import "./globals.css";
import { AuthProvider } from "@/hooks/useAuth";
import { ShopProvider } from "@/hooks/useShop";
import { ToastProvider } from "@/components/ui/Toast";
import { LanguageProvider } from "@/hooks/useLanguage";
import { OfflineManager } from "@/components/pwa/OfflineManager";

const SplashScreen = dynamic(() =>
  import("@/components/branding/SplashScreen").then((mod) => mod.SplashScreen)
);
const InstallAppPrompt = dynamic(() =>
  import("@/components/pwa/InstallAppPrompt").then((mod) => mod.InstallAppPrompt)
);

const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#2563EB",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://selloraretail.vercel.app"),
  title: "SELLORA — Simple Billing & Stock App for Shops",
  description:
    "Create customer bills fast, update shop stock automatically on every sale, and see what to reorder next. Free early access for Indian shops.",
  keywords: [
    "retail billing",
    "POS billing",
    "inventory management",
    "kirana store software",
    "smart reordering",
    "gst billing",
  ],
  openGraph: {
    title: "SELLORA — Simple Billing & Stock App for Shops",
    description:
      "Create customer bills fast, update stock automatically on every sale, and see what to reorder next.",
    url: "https://selloraretail.vercel.app",
    siteName: "SELLORA",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SELLORA — Simple Billing & Stock App for Shops",
    description:
      "Create customer bills fast, update stock automatically on every sale, and see what to reorder next.",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "SELLORA",
  },
  icons: {
    icon: [
      { url: "/icon.svg?v=6", type: "image/svg+xml" },
      { url: "/favicon.png?v=6", sizes: "48x48", type: "image/png" },
    ],
    shortcut: "/favicon.png?v=6",
    apple: "/apple-touch-icon.png?v=6",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`min-h-full ${inter.variable}`}>
      <body className="min-h-full font-sans bg-canvas text-ink antialiased">
        <LanguageProvider>
          <AuthProvider>
            <ShopProvider>
              <ToastProvider>
                <OfflineManager>
                  <SplashScreen />
                  <InstallAppPrompt />
                  {children}
                </OfflineManager>
              </ToastProvider>
            </ShopProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
