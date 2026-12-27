import { LuGraduationCap, LuKeyRound, LuMail, LuUserRound } from "react-icons/lu";
import type { Account } from "../hooks/use-account";
import InformationRows from "./InformationRows";

type Props = { account: Account };

/** Everything we know about someone, also what is private. Only for their own page. */
export default function AccountInformation({ account }: Props) {
  return (
    <InformationRows
      rows={[
        { label: "Name", value: account.name, icon: <LuUserRound /> },
        { label: "Email", value: account.email, icon: <LuMail /> },
        { label: "School", value: account.school, icon: <LuGraduationCap /> },
        {
          label: "Signs in with",
          value: account.method,
          icon: account.method === "Google" ? <img src="/google.webp" alt="" width={20} height={20} /> : <LuKeyRound />,
        },
      ]}
    />
  );
}
