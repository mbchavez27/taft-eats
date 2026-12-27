import MapMissing from "./MapMissing";
import { pinMapSize } from "./map-style";

/** Without the map, the location of the phone still works. */
export default function PinMapMissing() {
  return <MapMissing size={pinMapSize} message="The map couldn't load. If you're at the place, use your location." />;
}
