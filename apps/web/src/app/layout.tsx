
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HealthTrack | Personal Health Management",
  description:
    "Track your health, nutrition, fitness and personal progress.",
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
