import { LuCircleAlert } from "react-icons/lu";

/** What went wrong when no box is to blame. Always there, so screen readers notice when it gets words. */
export default function FormProblem({ children }: { children: string | undefined }) {
  return (
    <p role="alert" className="flex gap-1.5 text-sm font-medium empty:hidden">
      {children && (
        <>
          <LuCircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {children}
        </>
      )}
    </p>
  );
}
