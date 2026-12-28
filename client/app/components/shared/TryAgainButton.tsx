import { solidButtonStyle } from "./button-style";

/** For a page that couldn't load. */
export default function TryAgainButton() {
  return (
    <button type="button" onClick={() => window.location.reload()} className={`cursor-pointer ${solidButtonStyle}`}>
      Try again
    </button>
  );
}
