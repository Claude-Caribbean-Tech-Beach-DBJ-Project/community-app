import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import CelebrateHost from "@/components/CelebrateHost";
import TabBar, { TabBarView } from "@/components/TabBar";
import { site } from "@/lib/content";
import "./globals.css";

export const metadata: Metadata = {
  title: site.name,
  description: site.home.intro,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f5132",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-JM" className="h-full antialiased">
      <body className="min-h-full flex flex-col pb-20 print:pb-0">
        {children}
        <CelebrateHost words={site.celebrate} />
        <Suspense fallback={<TabBarView labels={site.nav} />}>
          <TabBar labels={site.nav} />
        </Suspense>
      </body>
    </html>
  );
}
