import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

// Primary grotesque-neutral sans (Helvetica Now Display equivalent).
const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-inter",
  display: "swap",
});

// Display serif — Playfair Display: a refined, professional editorial serif.
// Reuses the same --font-nyght CSS variable so every existing font-serif /
// italic usage picks it up with no other edits.
const nyght = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-nyght",
  display: "swap",
});

const siteUrl = "https://anishjha-dev.vercel.app";
const description =
  "Anish Kumar Jha — Full-Stack Engineer & AI-systems builder. I ship end-to-end products: pgvector RAG pipelines, real-time microservices, and sub-1.2s, animation-rich interfaces.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Anish Kumar Jha — Full-Stack Engineer",
  description,
  keywords: [
    "Anish Kumar Jha",
    "Full-Stack Engineer",
    "AI Engineer",
    "RAG",
    "Next.js",
    "FastAPI",
    "React",
    "portfolio",
  ],
  authors: [{ name: "Anish Kumar Jha" }],
  openGraph: {
    title: "Anish Kumar Jha — Full-Stack Engineer",
    description,
    url: siteUrl,
    siteName: "Anish Kumar Jha",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Anish Kumar Jha — Full-Stack Engineer",
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${nyght.variable}`}>
      <body className="bg-canvas text-ink antialiased">{children}</body>
    </html>
  );
}
