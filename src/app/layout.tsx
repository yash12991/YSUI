import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SimplyUI — AI-Powered UI Studio",
  description: "Generate, visually edit, preview, and export production React & HTML UIs.",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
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
