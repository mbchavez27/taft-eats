import { redirect } from "react-router";
import { AccountPage, signInForAccount } from "~/features/account";
import {
  averageStars,
  placesOf,
  useRestaurants,
  YourDishes,
  YourRestaurants,
  YourReviews,
  type AddedDish,
  type Review,
} from "~/features/restaurants";
import { readOwnFromApi, sendToApi } from "~/lib/api.server";
import { keepTrying, sendForm } from "~/lib/connection";
import { readBox } from "~/lib/read-box";
import type { Route } from "./+types/account";

/** Read by the root layout: the page covers the photo at the sides. */
export const handle = { isFullWidth: true };

export function meta() {
  return [{ title: "Your account | Taft Eats" }];
}

/** Newest first. */
type Posts = Readonly<{ reviews: readonly Review[]; dishes: readonly AddedDish[]; /** By id. */ restaurants: readonly string[] }>;

/** What they added. Only for people who are signed in. */
export async function loader({ request }: Route.LoaderArgs) {
  return (await readOwnFromApi<Posts>(request, "/me/posts")) ?? redirect(signInForAccount);
}

export function clientLoader({ request, serverLoader }: Route.ClientLoaderArgs) {
  return keepTrying(() => serverLoader(), request.signal);
}

/** Edits the profile. */
export async function action({ request }: Route.ActionArgs) {
  const typed = await request.formData();
  const answer = await sendToApi(request, "PATCH", "/me", { name: readBox(typed, "name"), bio: readBox(typed, "bio") });
  return answer.init?.status === 401 ? redirect(signInForAccount) : answer;
}

export function clientAction({ serverAction }: Route.ClientActionArgs) {
  return sendForm(() => serverAction());
}

export default function Account({ loaderData, matches }: Route.ComponentProps) {
  const { restaurants: saved } = matches[0].loaderData;
  const { reviews, dishes, restaurants: addedIds } = loaderData;
  const restaurants = useRestaurants(saved);
  const added = placesOf(addedIds, restaurants);

  return (
    <main>
      <AccountPage
        numbers={{ reviews: reviews.length, averageStars: averageStars(reviews), dishes: dishes.length, restaurants: added.length }}
        posts={[
          { title: "Your reviews", list: <YourReviews reviews={reviews} restaurants={restaurants} /> },
          { title: "Dishes you added", list: <YourDishes dishes={dishes} restaurants={restaurants} /> },
          { title: "Restaurants you added", list: <YourRestaurants restaurants={added} /> },
        ]}
      />
    </main>
  );
}
