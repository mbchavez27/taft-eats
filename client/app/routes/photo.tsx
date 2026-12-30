import { readPhotoFromApi } from "~/lib/api.server";
import type { Route } from "./+types/photo";

/** Shows one size of a photo that someone added. */
export function loader({ params }: Route.LoaderArgs) {
  return readPhotoFromApi(params.photoId, params.size);
}
