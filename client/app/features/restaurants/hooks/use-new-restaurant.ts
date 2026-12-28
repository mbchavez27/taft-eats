import { useFetcher } from "react-router";
import { useIsSlow } from "~/hooks/use-is-slow";
import type { AddedRestaurant, FormAnswer } from "~/lib/form-answer";
import type { NewRestaurant } from "../domain/new-restaurant.domain";

type Sending = Readonly<{
  send: (restaurant: NewRestaurant) => void;
  answer: FormAnswer | undefined;
  /** The answer takes longer than a moment. */
  isBusy: boolean;
  /** Once it is saved and the page shows it. */
  added: AddedRestaurant | undefined;
}>;

/** Sends a new place to our server. */
export function useNewRestaurant(): Sending {
  const fetcher = useFetcher<FormAnswer>();

  return {
    send(restaurant) {
      // A second tap must not send it twice.
      if (fetcher.state === "submitting" || fetcher.data?.isDone) return;
      void fetcher.submit(JSON.stringify(restaurant), { method: "post", action: "/restaurants", encType: "application/json" });
    },
    answer: fetcher.data,
    isBusy: useIsSlow(fetcher.state !== "idle"),
    added: fetcher.state === "idle" ? fetcher.data?.added : undefined,
  };
}
