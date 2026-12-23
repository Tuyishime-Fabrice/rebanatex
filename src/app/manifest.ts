import type { MetadataRoute } from "next";

/** Web app manifest: name, colours and the leaf-and-circle icon from the RE-BANATEX logo. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RE-BANATEX",
    short_name: "RE-BANATEX",
    description: "Banana fibre textiles and products, made in Rwanda.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf9f3",
    theme_color: "#062e2d",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
