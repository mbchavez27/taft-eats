import type { ReactNode } from "react";
import { LuLoaderCircle } from "react-icons/lu";

type Props = {
  isBusy: boolean;
  /** The same size as the usual icon, so nothing jumps. */
  size?: string;
  /** The usual icon. */
  children: ReactNode;
};

/** The icon of a button, which turns into a spinner while its answer takes long. `FormProblem` says it to screen readers. */
export default function BusyIcon({ isBusy, size = "size-4", children }: Props) {
  return isBusy ? <LuLoaderCircle aria-hidden="true" className={`shrink-0 motion-safe:animate-spin ${size}`} /> : children;
}
