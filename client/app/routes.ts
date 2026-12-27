import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("restaurants/:restaurantId", "routes/restaurant.tsx"),
  route("students/:studentId", "routes/student.tsx"),
  route("account", "routes/account.tsx"),
  route("sign-in", "routes/sign-in.tsx"),
  route("sign-up", "routes/sign-up.tsx"),
] satisfies RouteConfig;
