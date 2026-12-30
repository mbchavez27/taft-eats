import { LuCircleAlert } from "react-icons/lu";

type Props = { isBusy: boolean; children: string | undefined };

/** What went wrong when no box is to blame, and that the answer takes a while. Both are always there, so screen readers notice when they get words. */
export default function FormProblem({ isBusy, children }: Props) {
  return (
    <>
      <span role="status" className="sr-only">
        {isBusy && "One moment"}
      </span>
      <p role="alert" className="flex gap-1.5 text-sm font-medium empty:hidden">
        {children && (
          <>
            <LuCircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {children}
          </>
        )}
      </p>
    </>
  );
}
