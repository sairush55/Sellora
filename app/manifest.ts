import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SELLORA — Simple Billing & Stock App",
    short_name: "SELLORA",
    description:
      "Create customer bills fast, update stock automatically on every sale, and track items to reorder.",
    start_url: "/sales/pos",
    id: "/sellora-pos",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#FAFAF7",
    theme_color: "#eab308",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
    categories: ["business", "finance", "productivity", "utilities"],
  };
}
