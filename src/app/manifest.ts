import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "GeoSUS",
    short_name: "GeoSUS",
    description: "Conte o que está sentindo e veja a unidade do SUS certa, aberta e perto de você.",
    lang: "pt-BR",
    start_url: "/",
    display: "standalone",
    background_color: "#F5FAF9",
    theme_color: "#FFFFFF",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
