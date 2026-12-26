import { useLocation, useNavigate } from "react-router";
import { readErrand } from "../domain/errand.domain";
import { signInAs, type Account } from "./use-account";
import { rememberErrand } from "./use-errand";

/** Signs someone in and takes them back to what they wanted to do, or home. */
export function useSignIn(): (account: Account) => void {
  const navigate = useNavigate();
  const state: unknown = useLocation().state;

  return (account) => {
    const errand = readErrand(state);
    signInAs(account);
    if (!errand) return void navigate("/");
    rememberErrand(errand);
    // The page they came from is always the one before this, with its filters and spot.
    void navigate(-1);
  };
}
