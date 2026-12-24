import { Link, type LinkProps } from "react-router";
import { useIsFullWidth } from "~/hooks/use-is-full-width";

/** A link to another page. On a full width page it plays the way out, however someone leaves. */
export default function PageLink(props: LinkProps & { ref?: React.Ref<HTMLAnchorElement> }) {
  return <Link viewTransition={useIsFullWidth()} {...props} />;
}
