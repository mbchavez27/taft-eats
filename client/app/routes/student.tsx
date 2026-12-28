import { LuArrowRight, LuCalendarDays, LuGraduationCap, LuUtensils } from "react-icons/lu";
import { isRouteErrorResponse, Link } from "react-router";
import { arrowIconStyle, solidButtonStyle } from "~/components/shared/button-style";
import { findPublicProfile, InformationRows, ProfileLayout } from "~/features/account";
import {
  averageStars,
  favoriteFood,
  findPostedReviews,
  firstNameOf,
  reviewingSince,
  sampleYourDishes,
  sampleYourRestaurants,
  useOpenNow,
  useRestaurants,
  YourDishes,
  YourRestaurants,
  YourReviews,
  type Student as PublicStudent,
} from "~/features/restaurants";
import { readFromApi } from "~/lib/api.server";
import type { Route } from "./+types/student";

/** Read by the root layout: the page covers the photo at the sides. */
export const handle = { isFullWidth: true };

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: `${loaderData?.student.name ?? "Not found"} | Taft Eats` }];
}

/** Everything here reaches the browser of whoever looks. Never add an email or how someone signs in. */
export async function loader({ params }: Route.LoaderArgs) {
  return { student: await readFromApi<PublicStudent>(`/students/${encodeURIComponent(params.studentId)}`) };
}

/** People who signed in since the page was loaded are only in this browser tab. Remove once the backend saves them. */
export async function clientLoader({ params, serverLoader }: Route.ClientLoaderArgs) {
  const profile = findPublicProfile(params.studentId);
  return profile ? { student: { ...profile, reviews: findPostedReviews(profile.id) } } : serverLoader();
}

export default function Student({ loaderData, matches }: Route.ComponentProps) {
  const { student } = loaderData;
  const { restaurants: saved } = matches[0].loaderData;
  const restaurants = useRestaurants(saved);
  const dishes = sampleYourDishes(saved);
  const added = useOpenNow(sampleYourRestaurants(saved));
  const { reviews } = student;
  const firstName = firstNameOf(student.name);

  return (
    <main>
      {/* The key starts over when one person leads to another. */}
      <ProfileLayout
        key={student.id}
        person={student}
        numbers={{
          reviews: reviews.length,
          averageStars: averageStars(reviews),
          dishes: dishes.length,
          restaurants: added.length,
        }}
        about={{
          title: `About ${firstName}`,
          content: (
            <InformationRows
              rows={[
                { label: "School", value: student.school, icon: <LuGraduationCap /> },
                { label: "Favorite food", value: favoriteFood(reviews, restaurants), icon: <LuUtensils /> },
                { label: "Reviewing since", value: reviewingSince(reviews), icon: <LuCalendarDays /> },
              ]}
            />
          ),
        }}
        posts={[
          { title: `${firstName}'s reviews`, list: <YourReviews reviews={reviews} restaurants={restaurants} /> },
          // Leave a list out when it is empty, once these are real.
          { title: `Dishes ${firstName} added`, list: <YourDishes dishes={dishes} restaurants={restaurants} /> },
          { title: `Restaurants ${firstName} added`, list: <YourRestaurants restaurants={added} /> },
        ]}
      />
    </main>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const isMissing = isRouteErrorResponse(error) && error.status === 404;

  return (
    <main className="page-container pt-8 pb-12">
      <h1 className="text-[1.75rem] leading-tight font-bold tracking-tight md:text-[2rem]">
        {isMissing ? "We couldn't find this person" : "This page couldn't load"}
      </h1>
      <p className="mt-2 text-ink-soft">
        {isMissing ? "They may have changed their name, or the link may be wrong." : "Check your connection and try again."}
      </p>
      <Link to="/" className={`mt-5 ${solidButtonStyle}`}>
        See all restaurants
        <LuArrowRight aria-hidden="true" className={arrowIconStyle} />
      </Link>
    </main>
  );
}
