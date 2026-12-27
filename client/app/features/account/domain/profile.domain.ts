type ProfileFields = Readonly<{ name: string; bio: string }>;

/** What to fix, in words, by box. */
export type ProfileMistakes = Readonly<Partial<Record<keyof ProfileFields, string>>>;

type ProfileResult = Readonly<{ ok: true; name: string; bio?: string }> | Readonly<{ ok: false; mistakes: ProfileMistakes }>;

export const maxNameLength = 50;
export const maxBioLength = 150;

/** One line, without extra spaces. */
export function tidyLine(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

export function readProfile(fields: ProfileFields): ProfileResult {
  const name = tidyLine(fields.name);
  const bio = tidyLine(fields.bio);
  const isTooLong = bio.length > maxBioLength;

  if (name === "" || isTooLong) {
    return {
      ok: false,
      mistakes: {
        ...(name === "" && { name: "Enter your name." }),
        ...(isTooLong && { bio: `Use ${maxBioLength} characters at most.` }),
      },
    };
  }
  return { ok: true, name, ...(bio && { bio }) };
}
