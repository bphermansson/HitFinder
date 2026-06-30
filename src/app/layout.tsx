import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HitFinder - Discover & Filter Hit Songs",
  description: "Browse classic hits from 1960s-2020s and live top charts. Sync your YouTube playlist to automatically exclude or mark duplicates and find new music discoveries.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
