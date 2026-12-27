import PageLink from "~/components/shared/PageLink";
import { useAccount } from "~/features/account";
import { addressOfStudent } from "../domain/student.domain";

type Props = { name: string };

/** The name of who wrote something. Its click area also covers the food picture before it, in a `relative` box. Your own leads to your account. */
export default function StudentLink({ name }: Props) {
  const isYou = useAccount()?.name === name;

  return (
    <PageLink
      to={isYou ? "/account" : addressOfStudent(name)}
      className="rounded-md outline-primary transition-colors duration-200 after:absolute after:top-0 after:left-0 after:size-11 hover:text-primary active:opacity-70 max-[12rem]:after:hidden"
    >
      {name}
    </PageLink>
  );
}
