declare module "next-pwa" {
  import type { NextConfig } from "next";

  interface PWAOptions {
    dest?: string;
    register?: boolean;
    skipWaiting?: boolean;
    disable?: boolean;
    workboxOptions?: Record<string, unknown>;
    buildExcludes?: RegExp[];
    dynamicStartUrl?: boolean;
    dynamicStartUrlRedirect?: string;
    sw?: string;
    scope?: string;
    publicExcludes?: string[];
    reloadOnOnline?: boolean;
    fallbacks?: Record<string, string>;
    cacheOnFrontEndNav?: boolean;
    aggressiveFrontEndNavCaching?: boolean;
  }

  function withPWA(options?: PWAOptions): (nextConfig: NextConfig) => NextConfig;

  export default withPWA;
}