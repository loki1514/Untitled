import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Inter, Bodoni_Moda } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const bodoni = Bodoni_Moda({ variable: "--font-bodoni", subsets: ["latin"], weight: ["500", "600"] });

export const metadata: Metadata = {
  title: {
    default: "GAME — Global Academy of Management and Entrepreneurship",
    template: "%s · GAME",
  },
  description:
    "GAME helps every student find their strength, learn it by playing, test it in the real world and become their truest self — with AI as a coach.",
};

export const viewport: Viewport = {
  themeColor: "#f6f7fb",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-IN"
      className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} ${bodoni.variable}`}
    >
      <body className="grain min-h-dvh">{children}</body>
    </html>
  );
}
