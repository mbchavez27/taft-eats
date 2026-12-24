import { lazy, Suspense, useRef, type MouseEvent, type ReactNode } from "react";
import { LuArrowLeft, LuExternalLink } from "react-icons/lu";
import { useLocation, useNavigate } from "react-router";
import PageLink from "~/components/shared/PageLink";
import MenuList from "../components/MenuList";
import RestaurantHero from "../components/RestaurantHero";
import ReviewList from "../components/ReviewList";
import SectionLinks from "../components/SectionLinks";
import { describePlace, type Landmark } from "../domain/landmark.domain";
import { addressOfRestaurant, directionsAddress } from "../domain/restaurant-page.domain";
import type { Restaurant } from "../domain/restaurant.domain";
import { reviewsOf, type Review } from "../domain/review.domain";
import { useHasArrived } from "../hooks/use-has-arrived";
import { useIsBrowser } from "../hooks/use-is-browser";

// The map library is large, so it stays out of the page's own code. Without it, the words still help.
const PlaceMap = lazy(() => import("../components/PlaceMap").catch(() => ({ default: () => null })));

const mapSpace = <div className="h-72 rounded-md bg-line/60 md:h-96" />;

const sections = ["Menu", "Reviews", "Location"] as const;

type Props = {
  restaurant: Restaurant;
  reviews: readonly Review[];
  landmarks: readonly Landmark[];
};

/** Everything about one place, using the full width of the screen. */
export default function RestaurantPage({ restaurant, reviews, landmarks }: Props) {
  const pageRef = useRef<HTMLDivElement>(null);
  const isBrowser = useIsBrowser();
  const hasArrived = useHasArrived(addressOfRestaurant(restaurant.id));
  const whereabouts = describePlace(restaurant, landmarks);

  function jumpTo(section: string) {
    const title = pageRef.current?.querySelector<HTMLElement>(`[data-section="${section}"]`);
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    title?.focus({ preventScroll: true });
    title?.scrollIntoView({ behavior: isCalm ? "instant" : "smooth" });
  }

  return (
    <div ref={pageRef}>
      <RestaurantHero restaurant={restaurant} backLink={<BackLink />} />
      <div className="[view-transition-name:restaurant-body]">
        <SectionLinks sections={sections} onJump={jumpTo} />
        <div className="page-container space-y-14 pt-10 pb-16 md:space-y-20 md:pt-14 md:pb-24 lg:space-y-24">
          <PageSection title="Menu">
            <MenuList menu={restaurant.menu ?? []} />
          </PageSection>
          <PageSection title="Reviews">
            <ReviewList rating={restaurant.rating} reviews={reviewsOf(restaurant.id, reviews)} />
          </PageSection>
          <PageSection title="Location">
            <div className="grid grid-cols-1 gap-x-16 gap-y-6 lg:grid-cols-[1fr_2fr] xl:gap-x-20">
              <div className="md:text-lg">
                {whereabouts && <p className="font-semibold">{whereabouts}</p>}
                <p className="text-ink-soft">{restaurant.walkMinutes} min walk</p>
                <a
                  href={directionsAddress(restaurant.location)}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex min-h-11 max-w-full items-center gap-2 rounded-md font-medium text-primary underline underline-offset-4 active:opacity-70"
                >
                  <span className="min-w-0 wrap-anywhere">Directions on OpenStreetMap</span>
                  <LuExternalLink aria-hidden="true" className="size-4 shrink-0" />
                  <span className="sr-only">, opens in a new tab</span>
                </a>
              </div>
              {/* Drawing a map is heavy enough to make the opening animation stutter, so it comes after. */}
              {isBrowser && (
                <Suspense fallback={mapSpace}>
                  {hasArrived ? <PlaceMap location={restaurant.location} /> : mapSpace}
                </Suspense>
              )}
            </div>
          </PageSection>
        </div>
      </div>
    </div>
  );
}

/** Returns to the same filters and spot. From a shared link there is no such spot, so it opens the home page. */
function BackLink() {
  const navigate = useNavigate();
  const cameFromFeed = useLocation().state?.cameFromFeed === true;

  function handleClick(event: MouseEvent) {
    const opensNewTab = event.metaKey || event.ctrlKey || event.shiftKey;
    if (!cameFromFeed || opensNewTab) return;
    event.preventDefault();
    navigate(-1);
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
    <section>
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
