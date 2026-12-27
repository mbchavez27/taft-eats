import { useLocation, useNavigate } from "react-router";
import { signOut } from "./use-account";

/** Signs someone out. The account page is only for people who are signed in, so there it goes home first. */
export function useSignOut(): () => Promise<void> {
  const navigate = useNavigate();
  const isOnAccount = useLocation().pathname === "/account";

  return async () => {
    if (isOnAccount) await navigate("/", { replace: true, viewTransition: true });
    signOut();
  };
}
