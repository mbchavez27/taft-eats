import type { ReactNode } from "react";
import type { MapApp } from "../domain/restaurant-page.domain";

type Props = { app: MapApp; address: string; children: ReactNode };

/** Each app in its own colors. These are used nowhere else on the site. */
const looks: Record<MapApp, { logo: string; style: string }> = {
  googleMaps: { logo: "/google-maps.webp", style: "border-[#9aa0a6] hover:bg-[#e8f0fe]" },
  openStreetMap: { logo: "/openstreetmap.webp", style: "border-[#7ebc6f] hover:bg-[#edf6ea]" },
};

/**
 * Opens a map app in a new tab. It has that app's logo and look, so people find the one they know.
 * The space at the sides is in pixels, so it doesn't grow with large text and break "OpenStreetMap".
 */
export default function MapAppLink({ app, address, children }: Props) {
  const { logo, style } = looks[app];

  return (
    <a
      href={address}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex min-h-11 max-w-full items-center gap-[10px] rounded-md border bg-white py-2 pr-[14px] pl-[12px] text-[0.9375rem] font-medium text-ink outline-offset-2 outline-primary transition-colors duration-200 active:opacity-70 ${style}`}
    >
      {/* Saved with our site, so neither app learns who opened this page. */}
      <img src={logo} alt="" width={20} height={20} className="size-5 shrink-0" />
      <span className="min-w-0 wrap-anywhere">
        {children}
        <span className="sr-only">, opens in a new tab</span>
      </span>
    </a>
  );
}
