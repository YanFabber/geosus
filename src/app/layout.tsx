import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "GeoSUS: para onde ir?",
  description:
    "Conte o que está sentindo e veja a unidade do SUS certa, aberta e perto de você, em João Pessoa.",
  appleWebApp: { capable: true, title: "GeoSUS" },
};

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

// Sem maximumScale: a pessoa pode dar zoom (acessibilidade).
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0F1D29" },
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
  ],
  viewportFit: "cover",
};

// No rodapé (padrão do sonner) o toast cobria a barra fixa "Ligar 192". Fica no topo, logo abaixo
// do header de 56px. O sonner usa `mobileOffset` abaixo de 600px e `offset` acima: os dois levam o mesmo valor.
const TOAST_OFFSET = { top: 64 };

// O padrão do sonner é 13px; nenhum texto da interface fica abaixo de 15px (docs/ux-plan.md, 2.1).
// `toastOptions` substitui o do wrapper do shadcn, por isso a classe "cn-toast" é repetida aqui.
const TOAST_OPTIONS = { classNames: { toast: "cn-toast" }, style: { fontSize: "1rem" } };

// Aplica o tema antes da primeira pintura (sem piscar): o escuro é o padrão da identidade; "claro" só se a pessoa escolher.
const THEME_SCRIPT =
  "try{var t=localStorage.getItem('geosus.tema');" +
  "if(t!=='claro')document.documentElement.classList.add('dark')}catch(e){document.documentElement.classList.add('dark')}";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${jetbrains.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        {children}
        <Toaster
          theme="system"
          position="top-center"
          offset={TOAST_OFFSET}
          mobileOffset={TOAST_OFFSET}
          toastOptions={TOAST_OPTIONS}
        />
      </body>
    </html>
  );
}
