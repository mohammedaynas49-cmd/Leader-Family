import type { Metadata, Viewport } from "next";
import { getServerLocale } from "@/lib/server-locale";
import "./globals.css";

const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400;1,6..72,500&family=Noto+Naskh+Arabic:wght@500;600;700&family=Noto+Sans+Arabic:wght@400;500;600;700&family=Outfit:wght@400;500;600;700&display=swap";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://dar-al-karama.vercel.app"),
  title: {
    default: "Dar Al Karama — Maison de solidarité",
    template: "%s — Dar Al Karama",
  },
  description:
    "Dar Al Karama aide les familles pauvres, les orphelins et les familles sinistrées au Maroc, et organise des cercles gratuits de mémorisation du Coran pour les enfants et les jeunes.",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "Dar Al Karama — Maison de solidarité",
    description:
      "Association à Casablanca : familles pauvres, orphelins, sinistrés, et mémorisation du Coran pour les enfants et les jeunes.",
    images: ["/og.jpg"],
    type: "website",
    locale: "fr_MA",
  },
};

export const viewport: Viewport = {
  themeColor: "#24382e",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getServerLocale();

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={GOOGLE_FONTS_URL} />
      </head>
      <body className="min-h-screen bg-bg text-ink antialiased selection:bg-gold-soft selection:text-ink">
        {children}
      </body>
    </html>
  );
}
