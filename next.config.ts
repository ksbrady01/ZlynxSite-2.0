import type { NextConfig } from "next";
const config: NextConfig = {
  devIndicators: false,
  serverExternalPackages: ["onnxruntime-node"],
  outputFileTracingIncludes: { "/api/assistant": ["./models/minilm/*"] },
  allowedDevOrigins: process.env.CODEX_PREVIEW_HOST
    ? [process.env.CODEX_PREVIEW_HOST]
    : [],
  async redirects() {
    return [
      "index",
      "services",
      "solutions",
      "about",
      "partners",
      "contact",
    ].map((name) => ({
      source: `/${name}.html`,
      destination: name === "index" ? "/" : `/${name}`,
      permanent: true,
    }));
  },
};
export default config;
