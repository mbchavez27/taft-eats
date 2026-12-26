import { useState } from "react";
import { boxStyle } from "~/components/shared/box-style";
import Field from "~/components/shared/Field";

type Props = {
  hint?: string;
  mistake?: string;
  /** Tells password managers whether to fill in a saved one or offer a new one. */
  kind: "current-password" | "new-password";
};

/** A password, hidden until they ask to see it. */
export default function PasswordField({ hint, mistake, kind }: Props) {
  const [isShown, setIsShown] = useState(false);

  return (
    <Field label="Password" hint={hint} mistake={mistake}>
      {(box) => (
        <div className="relative">
          <input
            {...box}
            name="password"
            type={isShown ? "text" : "password"}
            autoComplete={kind}
            autoCapitalize="none"
            spellCheck={false}
            className={`h-11 pr-18 ${boxStyle}`}
          />
          <button
            type="button"
            onClick={() => setIsShown(!isShown)}
            className="absolute inset-y-0 right-0 flex min-w-16 cursor-pointer items-center justify-center rounded-md px-3 text-[0.9375rem] font-semibold text-ink-soft outline-primary hover:text-ink active:opacity-70"
          >
            {isShown ? "Hide" : "Show"}
            <span className="sr-only"> password</span>
          </button>
        </div>
      )}
    </Field>
  );
}
