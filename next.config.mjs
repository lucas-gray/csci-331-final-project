import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

/** @type {(phase: string) => import('next').NextConfig} */
export default function nextConfig(phase) {
  return {
    output: "export",
    // GitHub Pages serves the site from /csci-331-final-project, but locally
    // `npm run dev` should work at http://localhost:3000.
    basePath: phase === PHASE_DEVELOPMENT_SERVER ? "" : "/csci-331-final-project",
  };
}
