import type { Metadata } from "next";
import { DM_Sans, DM_Serif_Display } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  preload: true,
});

const dmSerif = DM_Serif_Display({
  variable: "--font-dm-serif",
  subsets: ["latin"],
  weight: "400",
  preload: true,
});

export const metadata: Metadata = {
  title: "Nexova Solutions | Talento que impulsa empresas",
  description:
    "Headhunting, outsourcing de atención al cliente y formación corporativa para empresas de tecnología, retail y servicios financieros.",
  metadataBase: new URL("https://nexova.com"),
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Nexova Solutions | Talento que impulsa empresas",
    description:
      "Conectamos empresas en crecimiento con el talento y los equipos que necesitan.",
    url: "https://nexova.com",
    siteName: "Nexova Solutions",
    locale: "es_ES",
    type: "website",
    images: [
      {
        url: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=85",
        width: 1200,
        height: 630,
        alt: "Equipo profesional en sesión de trabajo",
      },
      {
        url: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=85",
        width: 800,
        height: 420,
        alt: "Equipo profesional",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nexova Solutions | Talento que impulsa empresas",
    description: "Headhunting y formación corporativa para empresas en crecimiento",
    creator: "@nexovasolutions",
    images: [
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=85",
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${dmSans.variable} ${dmSerif.variable} h-full antialiased`}>
      <body className="min-h-full bg-paper font-sans text-ink">{children}</body>
    </html>
  );
}
