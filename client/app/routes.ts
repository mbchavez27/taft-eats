import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("restaurants/:restaurantId", "routes/restaurant.tsx"),
  route("students/:studentId", "routes/student.tsx"),
  route("account", "routes/account.tsx"),
  route("account/password", "routes/account-password.tsx"),
  route("sign-in", "routes/sign-in.tsx"),
  route("sign-in/google", "routes/sign-in-google.tsx"),
  route("sign-up", "routes/sign-up.tsx"),
  route("sign-out", "routes/sign-out.tsx"),
] satisfies RouteConfig;
