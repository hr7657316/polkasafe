/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially useful
 * for Docker builds.
 */
import "./src/env.js";

/** @type {import("next").NextConfig} */
const config = {
    devIndicators: false,
    // Disable Turbopack for development to avoid runtime errors
    turbo: {
        root: process.cwd(),
    },
    // Improve build stability
    experimental: {
        turbo: undefined, // Disable experimental Turbopack features
    },
    // Output file tracing configuration
    outputFileTracingRoot: process.cwd(),
};

export default config;
