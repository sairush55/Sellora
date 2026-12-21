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
    background_color: "#F8FAFC",
    theme_color: "#2563EB",
    icons: [
      {
        src: "/icon-192.png?v=6",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-512.png?v=6",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon.svg?v=6",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
    categories: ["business", "finance", "productivity", "utilities"],
  };
}
