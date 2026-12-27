/** Free, with no account or key. Any other MapLibre style address works here too. */
export const mapStyle = "https://tiles.openfreemap.org/styles/positron";

/** The slight sepia turns the map's cold grey into something closer to the cream page. */
export const warmMapStyle = "[&_.maplibregl-canvas]:sepia-[0.35]";

/** The map in a form, for putting a pin on. */
export const pinMapSize = "h-64 md:h-80";

/** The space for the map of one place, also before it loads. On laptops it is as tall as the details beside it. */
export const placeMapSize = "h-72 md:h-96 lg:h-full lg:min-h-112";
