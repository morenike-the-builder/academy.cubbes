import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/familjen-grotesk/400.css";
import "@fontsource/familjen-grotesk/500.css";
import "@fontsource/familjen-grotesk/600.css";
import "@fontsource/familjen-grotesk/700.css";
import "./globals.css";
import { ChooseWork } from "@/components/account";
import { Pwa } from "@/components/pwa";

export const metadata: Metadata = {
  title: { default: "Cubbes Academy", template: "%s | Cubbes Academy" },
  description: "Free courses for Nigerian students and recent graduates. Pick a skill and make something real.",
  applicationName: "Cubbes Academy",
  appleWebApp: { capable: true, title: "Academy", statusBarStyle: "default" },
  icons: { icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" }], apple: "/icons/apple.png" },
};
export const viewport: Viewport = { themeColor: "#2463EB", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-NG">
      <body>{children}<ChooseWork /><Pwa /></body>
    </html>
  );
}
