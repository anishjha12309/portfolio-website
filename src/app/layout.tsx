import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { person } from "@/content/site";
import "./globals.css";

const imbue = localFont({
  src: "../fonts/imbue.woff2",
  weight: "400 700",
  variable: "--font-imbue",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const archivo = localFont({
  src: "../fonts/archivo.woff2",
  weight: "400 700",
  variable: "--font-archivo",
  display: "swap",
});

const description = `${person.role}. ${person.pitch}`;

export const metadata: Metadata = {
  metadataBase: new URL(person.url),
  title: { default: `${person.name}, ${person.role.toLowerCase()}`, template: `%s, ${person.name}` },
  description,
  authors: [{ name: person.name, url: person.url }],
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: person.name, title: `${person.name}, ${person.role.toLowerCase()}`, description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#130b04", colorScheme: "only light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${imbue.variable} ${archivo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
