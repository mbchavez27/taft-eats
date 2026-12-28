import type { Config } from "@react-router/dev/config";

export default {
  // Config options...
  // Server-side render by default, to enable SPA mode set this to `false`
  ssr: true,
  // There are few pages, and knowing all of them lets links work without a connection.
  routeDiscovery: { mode: "initial" },
} satisfies Config;
