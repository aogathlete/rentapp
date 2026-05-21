import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "LedgeTen — Property management for small landlords",
  description:
    "LedgeTen is property management software designed for landlords with 1–25 units. Track rent, log maintenance, organize expenses for Schedule E.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased font-sans">{children}</body>
    </html>
  );
}
