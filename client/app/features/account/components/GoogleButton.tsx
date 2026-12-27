import { useIsBrowser } from "~/hooks/use-is-browser";
import { schoolBadge } from "../domain/school.domain";
import type { NewAccount } from "../hooks/use-account";
import { useSignIn } from "../hooks/use-sign-in";

/** What Google will tell us about someone. A sample DLSU student until there is a backend. */
const sampleEmail = "kai@dlsu.edu.ph";
const sampleStudent: NewAccount = { name: "Kai M.", email: sampleEmail, method: "Google", school: schoolBadge(sampleEmail) };

/** Follows Google's rules for this button: white, their gray outline, and their logo as it is. */
export default function GoogleButton() {
  const signIn = useSignIn();
  const isBrowser = useIsBrowser();

  return (
    <button
      type="button"
      disabled={!isBrowser}
      onClick={() => signIn(sampleStudent)}
      className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-[10px] rounded-md border border-[#747775] bg-white px-3 py-2 font-medium text-[#1f1f1f] outline-offset-2 outline-primary transition-colors duration-200 hover:bg-[#f2f2f2] active:opacity-70"
    >
      {/* Saved with our site, so Google doesn't learn who opened this page. */}
      <img src="/google.webp" alt="" width={20} height={20} className="size-5 shrink-0" />
      Continue with Google
    </button>
  );
}
