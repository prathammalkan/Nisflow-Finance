import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Syne } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import NextTopLoader from "nextjs-toploader";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://nisflow.finance";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NisFlow Finance — Double-Entry Personal Finance & Indian Tax Intelligence",
    template: "%s | NisFlow Finance",
  },
  description:
    "Personal AI-powered finance companion built for India. Paise-precision double-entry ledger, FY2025-26 Old vs New tax comparison, RBI/NPCI UPI limit guard, and full data portability.",
  keywords: [
    "personal finance India",
    "double-entry ledger",
    "income tax calculator FY 2025-26",
    "old vs new tax regime",
    "UPI transaction limits NPCI",
    "AIS TIS reconciliation",
    "wealth tracker India",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "NisFlow Finance",
    title: "NisFlow Finance — Double-Entry Personal Finance & Indian Tax Intelligence",
    description:
      "Track bank accounts, UPI payments, loans, investments, IPOs, and FY2025-26 income tax on a paise-precision double-entry ledger.",
    images: [
      {
        url: "/icon-512.png",
        width: 512,
        height: 512,
        alt: "NisFlow Finance",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "NisFlow Finance — Double-Entry Personal Finance & Tax Intelligence",
    description:
      "Paise-precision double-entry ledger, FY2025-26 tax comparator, and RBI/NPCI UPI limit intelligence for India.",
    images: ["/icon-512.png"],
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "NisFlow",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf6f1" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0e" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${plusJakartaSans.variable} ${syne.variable} antialiased selection:bg-primary/20`}>
        <NextTopLoader color="#7c3aed" showSpinner={false} />
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
