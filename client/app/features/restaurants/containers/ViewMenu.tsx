import MenuLink from "~/components/shared/MenuLink";
import { useViewLinks } from "../hooks/use-view-links";

/** The list and map choice as rows, for the sidebar on phones and tablets. */
export default function ViewMenu() {
  return useViewLinks().map(({ view, label, Icon, to, isCurrent }) => (
    <MenuLink key={view} to={to} label={label} Icon={Icon} isCurrent={isCurrent} />
  ));
}
