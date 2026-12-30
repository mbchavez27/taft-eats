import { lazy, Suspense, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { LuArrowLeft } from "react-icons/lu";
import { useLocation, useNavigate } from "react-router";
import PageLink from "~/components/shared/PageLink";
import GettingThere from "../components/GettingThere";
import { placeMapSize } from "../components/map-style";
import MapMissing from "../components/MapMissing";
import MenuList from "../components/MenuList";
import MenuPhotos from "../components/MenuPhotos";
import NearbyPlaces from "../components/NearbyPlaces";
import RestaurantHero from "../components/RestaurantHero";
import RouteFromMe from "../components/RouteFromMe";
import ReviewList from "../components/ReviewList";
import SectionLinks from "../components/SectionLinks";
import WhenNear from "../components/WhenNear";
import WriteReview from "../components/WriteReview";
import { placesNear, type Landmark } from "../domain/landmark.domain";
import { addressOfRestaurant } from "../domain/restaurant-page.domain";
import { shownMenuPhotos, type Restaurant } from "../domain/restaurant.domain";
import type { Review } from "../domain/review.domain";
import { useCurrentSection } from "../hooks/use-current-section";
import { useHasArrived } from "../hooks/use-has-arrived";
import { useAccount } from "~/features/account";
import { useRoute } from "../hooks/use-route";

// The map library is large, so it stays out of the page's own code. Without it, a short message takes its place.
const PlaceMap = lazy(() => import("../components/PlaceMap").catch(() => ({ default: () => <MapMissing /> })));

const mapSpace = <div className={`rounded-md bg-line/60 ${placeMapSize}`} />;

const sections = ["Menu", "Reviews", "Location"] as const;

type Props = {
  restaurant: Restaurant;
  /** Newest first. */
  reviews: readonly Review[];
  landmarks: readonly Landmark[];
  /** Every place, to find others close by. */
  restaurants: readonly Restaurant[];
};

/** Everything about one place, using the full width of the screen. */
export default function RestaurantPage({ restaurant, reviews, landmarks, restaurants }: Props) {
  const pageRef = useRef<HTMLDivElement>(null);
  const { current, choose } = useCurrentSection(pageRef, sections);
  const account = useAccount();
  const hasArrived = useHasArrived(addressOfRestaurant(restaurant.id));
  const { rating, menu = [] } = restaurant;
  const yours = reviews.find(({ authorId }) => authorId === account?.id);
  const [firstId] = useState(yours?.id);
  const { route, findMe } = useRoute(restaurant.location, hasArrived);
  const nearbyPlaces = placesNear(restaurant, restaurants);

  function jumpTo(section: (typeof sections)[number]) {
    choose(section);
    const title = pageRef.current?.querySelector<HTMLElement>(`[data-section="${section}"]`);
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    title?.focus({ preventScroll: true });
    title?.scrollIntoView({ behavior: isCalm ? "instant" : "smooth" });
  }

  return (
    <div ref={pageRef}>
      <RestaurantHero restaurant={restaurant} backLink={<BackLink />} />
      <div className="[view-transition-name:restaurant-body]">
        <SectionLinks sections={sections} current={current} onJump={jumpTo} />
        <PageSection title="Menu">
          <div className="space-y-10 md:space-y-12">
            <MenuPhotos photos={shownMenuPhotos(restaurant)} />
            <MenuList key={restaurant.id} restaurantId={restaurant.id} menu={menu} canAdd={!restaurant.isClaimed} />
          </div>
        </PageSection>
        <PageSection title="Reviews">
          <ReviewList
            rating={rating}
            reviews={reviews}
            postedId={yours?.id === firstId ? undefined : yours?.id}
            writing={<WriteReview key={restaurant.id} restaurant={restaurant} isFirst={!rating} yours={yours} />}
          />
        </PageSection>
        <PageSection title="Location">
          <div className="space-y-10 md:space-y-12">
            <GettingThere
              restaurant={restaurant}
              landmarks={landmarks}
              // Drawing a map is heavy enough to make the opening animation stutter and phones slow, so it waits for both.
              map={
                <WhenNear key={restaurant.id} placeholder={mapSpace}>
                  {hasArrived ? (
                    <Suspense fallback={mapSpace}>
                      <PlaceMap
                        restaurant={restaurant}
                        landmarks={landmarks.filter(({ id }) => id !== restaurant.landmarkId)}
                        route={route.status === "found" ? route.line : undefined}
                      />
                    </Suspense>
                  ) : (
                    mapSpace
                  )}
                </WhenNear>
              }
              route={<RouteFromMe route={route} destination={restaurant.location} onFindMe={findMe} />}
              isTooFarToWalk={route.status === "tooFar"}
            />
            {nearbyPlaces.length > 0 && <NearbyPlaces places={nearbyPlaces} />}
          </div>
        </PageSection>
      </div>
    </div>
  );
}

/** Returns to the same filters and spot. From a shared link there is no such spot, so it opens the home page. */
function BackLink() {
  const navigate = useNavigate();
  const state: unknown = useLocation().state;
  const cameFromFeed = typeof state === "object" && state !== null && "cameFromFeed" in state && state.cameFromFeed === true;

  function handleClick(event: MouseEvent) {
    const opensNewTab = event.metaKey || event.ctrlKey || event.shiftKey;
    if (!cameFromFeed || opensNewTab) return;
    event.preventDefault();
    void navigate(-1);
  }

  return (
    <PageLink
      to="/"
      onClick={handleClick}
      className="-ml-3 inline-flex h-11 items-center gap-2 rounded-md bg-black/50 px-3 font-medium outline-surface transition-colors hover:bg-black/70 active:opacity-70"
    >
      <LuArrowLeft aria-hidden="true" className="size-5" />
      Back
    </PageLink>
  );
}

function PageSection({ title, children }: { title: (typeof sections)[number]; children: ReactNode }) {
  return (
    // The line runs from edge to edge, while the lines inside a section stop at the text.
    <section className="page-container border-line py-12 not-first-of-type:border-t first-of-type:pt-10 md:py-16 md:first-of-type:pt-14 lg:py-20">
      {/* The margin keeps the title clear of the navbar and the links that stay on top. */}
      <h2
        data-section={title}
        tabIndex={-1}
        className="mb-6 scroll-mt-36 rounded-md text-2xl font-bold tracking-tight md:mb-8 md:text-[1.75rem]"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
