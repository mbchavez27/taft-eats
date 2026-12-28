import { sendPhotoToApi } from "~/lib/api.server";
import type { Route } from "./+types/photos";

/** Takes one photo, as it is, and passes it on without keeping it. */
export function action({ request }: Route.ActionArgs) {
  return sendPhotoToApi(request);
}
