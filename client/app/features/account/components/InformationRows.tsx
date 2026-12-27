import type { ReactNode } from "react";

type Props = {
  /** Rows without a value are left out. */
  rows: readonly Readonly<{ label: string; value?: string; icon: ReactNode }>[];
};

/** What we know about someone, one thing per row, each with its own picture. */
export default function InformationRows({ rows }: Props) {
  return (
    <dl className="divide-y divide-line">
      {rows.map(
        ({ label, value, icon }) =>
          value && (
            <div key={label} className="relative min-h-10 py-4 pl-14 first:pt-0 max-[12rem]:pl-0">
              <dt className="text-sm text-ink-soft">
                <span
                  aria-hidden="true"
                  className="absolute left-0 mt-0.5 flex size-10 items-center justify-center rounded-md bg-primary-soft text-primary max-[12rem]:hidden [&>*]:size-5"
                >
                  {icon}
                </span>
                {label}
              </dt>
              <dd className="text-lg leading-snug font-semibold wrap-anywhere">{value}</dd>
            </div>
          ),
      )}
    </dl>
  );
}
