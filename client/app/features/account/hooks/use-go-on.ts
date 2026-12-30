import { useLocation, useNavigate } from "react-router";
import { readDestination } from "../domain/destination.domain";
import { readErrand } from "../domain/errand.domain";
import { rememberErrand } from "./use-errand";

/** Takes someone who just signed in back to what they wanted to see or do, or home. */
export function useGoOn(): () => void {
  const navigate = useNavigate();
  const location = useLocation();
  const state: unknown = location.state;

  return () => {
    const destination = readDestination(location.search);
    // Takes the place of the sign in page, so going back doesn't ask them again.
    if (destination) return void navigate(destination.address, { replace: true, viewTransition: true });
    const errand = readErrand(state);
    if (!errand) return void navigate("/");
    rememberErrand(errand);
    // The page they came from is always the one before this, with its filters and spot.
    void navigate(-1);
  };
}
