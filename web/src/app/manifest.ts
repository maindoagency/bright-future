import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BrightFuture",
    short_name: "BrightFuture",
    description:
      "Match with mentors, discover scholarships, and track your educational progress worldwide.",
    start_url: "/en",
    display: "standalone",
    background_color: "#f3f7f5",
    theme_color: "#07352f",
    lang: "en",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
