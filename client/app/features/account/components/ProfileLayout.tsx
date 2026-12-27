import type { ReactNode } from "react";
import ProfileHeader, { type ProfileHeaderProps } from "./ProfileHeader";

type Props = ProfileHeaderProps & {
  about: Readonly<{ title: string; content: ReactNode }>;
  /** What they gave to the site, one list under the other. */
  posts: readonly Readonly<{ title: string; list: ReactNode }>[];
};

const titleStyle = "mb-5 text-2xl font-bold tracking-tight md:mb-6 md:text-[1.75rem]";

/** Your own page and everyone else's: who they are on top, then about them, then what they posted. */
export default function ProfileLayout({ about, posts, ...header }: Props) {
  return (
    <>
      <ProfileHeader {...header} />
      <div className="page-container [view-transition-name:account-body] lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:py-20">
        <section aria-label={about.title} className="py-12 md:py-16 lg:py-0 lg:pr-12">
          <h2 className={titleStyle}>{about.title}</h2>
          {about.content}
        </section>
        <div className="divide-y divide-line border-line max-lg:border-t lg:border-l lg:pl-12">
          {posts.map(({ title, list }) => (
            <section key={title} aria-label={title} className="py-12 md:py-16 lg:first:pt-0 lg:last:pb-0">
              <h2 className={titleStyle}>{title}</h2>
              {list}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
