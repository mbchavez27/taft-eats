import { useLocation, useNavigate, useSubmit } from "react-router";

/** Signs someone out. The account page is only for people who are signed in, so there it also goes home. */
export function useSignOut(): () => Promise<void> {
  const navigate = useNavigate();
  const submit = useSubmit();
  const isOnAccount = useLocation().pathname === "/account";

  return async () => {
    // Without an animation: the router can put its picture of the old page, name and all, over the answer below.
    if (isOnAccount) await navigate("/", { replace: true });
    // Apart from the page change, or tapping a link right after would cancel it and leave them signed in.
    await submit(null, { method: "post", action: "/sign-out", navigate: false });
  };
}
