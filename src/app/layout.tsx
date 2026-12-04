import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/ui/header";
import TabBar from "@/components/ui/tab-bar";
import ConnectionBanner from "@/components/ui/connection-banner";
import InlineScript from "@/components/ui/inline-script";
import { themeScript } from "@/components/ui/theme-toggle";
import Providers from "@/components/providers";

export const metadata: Metadata = {
  title: {
    default: "Veltrix",//  route segments that do not have one
    template: "%s | Veltrix",// add page/layout title as prefix 
  },
  description: "Live crypto markets, USD/PKR conversion and a paper-trading portfolio.",
  icons: {
    icon: [
      { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: { url: "/favicon/apple-touch-icon.png", sizes: "180x180" },
  },
};

export const viewport: Viewport = {
  // Lets pb-safe reach under the iPhone home indicator
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#15181d" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <InlineScript html={themeScript} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <Providers>
          <Header />
          <ConnectionBanner />
          {/* Bottom padding keeps content clear of the phone tab bar */}
          <div className="flex flex-1 flex-col pb-20 sm:pb-0">{children}</div>
          <TabBar />
        </Providers>
      </body>
    </html>
  );
}
