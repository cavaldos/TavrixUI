import type { Metadata } from "next";
import { CatalogTheme } from "./catalog-theme";
import { CatalogStatusProvider } from "./catalog-status";
import { readCatalogStatuses } from "./status-overrides";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://tavrixui.vercel.app"),
  title: "TavrixUI — Free React components for AI products",
  description: "Browse the TavrixUI catalog of React and Tailwind CSS components, screens, blocks, illustrations, and motion.",
  openGraph: { type: "website", siteName: "TavrixUI" },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/favicon.svg" },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const statuses = await readCatalogStatuses();
  return (
    <html lang="en" className="bg-shell antialiased" suppressHydrationWarning>
      <body className="catalog-dark scheme-dark min-h-dvh bg-shell font-sans text-ink" suppressHydrationWarning>
        <CatalogTheme>
          <CatalogStatusProvider initialStatuses={statuses}>{children}</CatalogStatusProvider>
        </CatalogTheme>
      </body>
    </html>
  );
}
