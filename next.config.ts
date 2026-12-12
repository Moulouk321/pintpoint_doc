import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  serverExternalPackages: ["pdfjs-dist"],
  outputFileTracingIncludes: {
    "/api/documents/process": ["./models/qwen-tokenizer/*.json"],
  },
};

export default nextConfig;
