import type { Photo } from "../domain/restaurant.domain";

type Props = {
  photo?: Photo;
  /** How wide it shows, so the browser downloads no more than it needs. */
  sizes: string;
  /** `first` is for the top of the page, and `next` for one swipe away. The others wait until someone scrolls near them. */
  load?: "first" | "next";
  /** Only when the name next to it doesn't say enough. */
  alt?: string;
};

/** Fills its box with the photo, or leaves the box plain when there is none. The name is always next to it. */
export default function PlacePhoto({ photo, sizes, load, alt = "" }: Props) {
  if (!photo) return null;
  return (
    <img
      src={photo.small}
      srcSet={`${photo.small} 640w, ${photo.medium} 1280w, ${photo.large} 2560w`}
      sizes={sizes}
      alt={alt}
      loading={load ? "eager" : "lazy"}
      fetchPriority={load === "next" ? "low" : undefined}
      draggable={false}
      // The card already downloaded the small one, so it fills the box until the sharp one arrives.
      style={load === "first" ? { backgroundImage: `url("${photo.small}")` } : undefined}
      className="absolute inset-0 size-full bg-cover bg-center object-cover"
    />
  );
}
