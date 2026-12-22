import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("map", "routes/map.tsx"),
  route("saved", "routes/saved.tsx"),
  route("login", "routes/login.tsx"),
] satisfies RouteConfig;
