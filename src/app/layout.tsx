import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const font = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "600", "700", "800"], variable: "--font", display: "swap" });
const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Tech Store — Ebooks, AI Prompt Packs, Templates & Digital Products | Tech Prothoy", template: "%s | Tech Store" },
  description: "Tech Store by Tech Prothoy: practical Bangla and English ebooks, AI prompt packs, templates, content packs and designs for creators and freelancers.",
  openGraph: { type: "website", siteName: "Tech Store", url: site },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en" className={font.variable}><body>{children}</body></html>);
}
