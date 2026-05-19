import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bottle — Social Discovery",
  description:
    "Bottle is a Telegram Mini App for social discovery and meaningful connections in Ethiopia and Africa.",
  keywords: ["dating", "social", "telegram", "ethiopia", "africa", "connections"],
  authors: [{ name: "Bottle Team" }],
  robots: "noindex, nofollow",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#0f0f0f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <head>
        {/* Telegram Web App SDK */}
        <script
          src="https://telegram.org/js/telegram-web-app.js"
          async
        />
      </head>
      <body className="h-full overflow-hidden bg-[#0f0f0f]">
        {children}
      </body>
    </html>
  );
}
