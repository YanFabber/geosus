import type { Metadata, Viewport } from "next";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "GeoSUS: para onde ir?",
  description:
    "Conte o que está sentindo e veja a unidade do SUS certa, aberta e perto de você, em João Pessoa.",
  appleWebApp: { capable: true, title: "GeoSUS" },
};

// Sem maximumScale: a pessoa pode dar zoom (acessibilidade).
export const viewport: Viewport = {
  themeColor: "#164A68",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        {children}
        <Toaster theme="light" />
      </body>
    </html>
  );
}
