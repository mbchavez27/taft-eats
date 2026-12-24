import PageLink from "./PageLink";

type Props = { onChoose?: () => void };

/** The sign in and sign up buttons, shared by the account card and the sidebar. */
export default function AccountActions({ onChoose }: Props) {
  return (
    <>
      <PageLink
        to="/sign-in"
        onClick={onChoose}
        className="flex min-h-11 items-center justify-center rounded-md bg-primary font-medium text-surface outline-primary transition-opacity hover:opacity-90 active:opacity-70"
      >
        Sign in
      </PageLink>
      <PageLink
        to="/sign-up"
        onClick={onChoose}
        className="mt-1 flex min-h-11 items-center justify-center rounded-md font-medium text-primary outline-primary transition-colors hover:bg-primary-soft active:opacity-70"
      >
        Sign up
      </PageLink>
    </>
  );
}
