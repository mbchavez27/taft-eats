import { useLocation, useNavigate } from "react-router";
import { readDestination } from "../domain/destination.domain";
import { readErrand } from "../domain/errand.domain";
import { signInAs, type NewAccount } from "./use-account";
import { rememberErrand } from "./use-errand";

/** Signs someone in and takes them back to what they wanted to see or do, or home. */
export function useSignIn(): (account: NewAccount) => void {
  const navigate = useNavigate();
  const location = useLocation();
  const state: unknown = location.state;

  return (account) => {
    const errand = readErrand(state);
    signInAs(account);
    const destination = readDestination(location.search);
    // Takes the place of the sign in page, so going back doesn't ask them again.
    if (destination) return void navigate(destination.address, { replace: true, viewTransition: true });
    if (!errand) return void navigate("/");
    rememberErrand(errand);
    // The page they came from is always the one before this, with its filters and spot.
    void navigate(-1);
  };
}
