import { redirect } from "react-router";
import { AccountPage, isSignedIn, signInForAccount, useAccount } from "~/features/account";
import {
  averageStars,
  renameYourReviews,
  sampleRestaurants,
  sampleYourDishes,
  sampleYourRestaurants,
  sampleYourReviews,
  useOpenNow,
  useRestaurants,
  useYourDishes,
  useYourRestaurants,
  useYourReviews,
  YourDishes,
  YourRestaurants,
  YourReviews,
} from "~/features/restaurants";

/** Read by the root layout: the page covers the photo at the sides. */
export const handle = { isFullWidth: true };

export function meta() {
  return [{ title: "Your account | Taft Eats" }];
}

/**
 * Opening the address or reloading. The server can't know anyone yet, so everyone has to sign in.
 * Once there is a backend, check their session here: only the server can really keep people out.
 */
export function loader() {
  return redirect(signInForAccount);
}

/** Coming from another page. Only this browser tab knows who is signed in, so it doesn't ask the server. */
export function clientLoader() {
  return isSignedIn() ? null : redirect(signInForAccount);
}

export default function Account() {
  const yourId = useAccount()?.id;
  const restaurants = useRestaurants(sampleRestaurants);
  const posted = useYourReviews(yourId);
  // Their own come first, then the made-up ones. One review per place, like everywhere else.
  const reviews = [...posted, ...sampleYourReviews.filter((sample) => !posted.some(({ restaurantId }) => restaurantId === sample.restaurantId))];
  const dishes = [...useYourDishes(yourId), ...sampleYourDishes];
  const added = useOpenNow([...useYourRestaurants(yourId), ...sampleYourRestaurants]);

  return (
    <main>
      <AccountPage
        numbers={{ reviews: reviews.length, averageStars: averageStars(reviews), dishes: dishes.length, restaurants: added.length }}
        posts={[
          { title: "Your reviews", list: <YourReviews reviews={reviews} restaurants={restaurants} /> },
          { title: "Dishes you added", list: <YourDishes dishes={dishes} restaurants={restaurants} /> },
          { title: "Restaurants you added", list: <YourRestaurants restaurants={added} /> },
        ]}
        onRename={renameYourReviews}
      />
    </main>
  );
}
