import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Document Assistant",
  description: "Enterprise-grade document intelligence assistant"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
