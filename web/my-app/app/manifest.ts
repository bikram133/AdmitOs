import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AdmitUS",
    short_name: "AdmitUS",
    description: "Your college application workspace",
    start_url: "/",
    display: "standalone",
    background_color: "#e9e9e9",
    theme_color: "#122023",
  };
}
