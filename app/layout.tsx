import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "./globals.css";
import "./advisor.css";
import { brand } from "@/lib/data";
import { Site } from "@/components/site";

export const metadata: Metadata = {
  metadataBase: new URL(brand.siteUrl || "http://localhost:3000"),
  icons: { icon: brand.logo },
  title: { default: brand.name, template: "%s | " + brand.name },
  robots: { index: false, follow: false },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-IN">
      <body>
        <Site>{children}</Site>
      </body>
    </html>
  );
}
