import type { Metadata, Viewport } from "next";
import { archivo, jetbrainsMono } from "@/lib/fonts";
import { getLang } from "@/lib/get-lang";
import "./globals.css";

export const metadata: Metadata = {
  title: "OVERLOAD",
  description: "Personal training log",
  appleWebApp: {
    title: "OVERLOAD",
    statusBarStyle: "black-translucent",
  },
  icons: {
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050506",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = await getLang();

  return (
    <html
      lang={lang}
      className={`${archivo.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
