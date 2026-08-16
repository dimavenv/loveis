import type { Metadata, Viewport } from "next";
import { Nunito, Pacifico } from "next/font/google";

import { HeartsBackground } from "@/components/hearts-background";

import "./globals.css";

const pacifico = Pacifico({
  weight: "400",
  subsets: ["latin", "cyrillic"],
  variable: "--font-pacifico",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin", "cyrillic"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Love is... — коллекция вкладышей",
  description:
    "Трекер коллекции вкладышей Love is...: 100 номеров, дубли, фотографии и прогресс.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fff6ef" },
    { media: "(prefers-color-scheme: dark)", color: "#2a1220" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" className={`${pacifico.variable} ${nunito.variable}`}>
      <body>
        <HeartsBackground />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
