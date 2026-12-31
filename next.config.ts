import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sitio 100 % estático: se puede alojar en Vercel, Netlify o cualquier servidor.
  output: "export",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
