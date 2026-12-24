import { LuStar } from "react-icons/lu";

type Props = {
  /** From 0 to 5. Part of a star is fine, such as 4.6. */
  stars: number;
  className?: string;
};

const places = [1, 2, 3, 4, 5];

/** A row of 5 stars, filled up to the exact number. */
export default function Stars({ stars, className = "size-4" }: Props) {
  const row = (style: string) => places.map((place) => <LuStar key={place} className={`shrink-0 ${className} ${style}`} />);

  return (
    <span className="relative flex w-fit text-gold">
      <span className="sr-only">{stars} out of 5 stars</span>
      <span aria-hidden="true" className="flex">
        {row("")}
      </span>
      <span aria-hidden="true" className="absolute inset-y-0 left-0 flex overflow-hidden" style={{ width: `${(stars / 5) * 100}%` }}>
        {row("fill-current")}
      </span>
    </span>
  );
}
