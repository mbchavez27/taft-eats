type ProfileFields = Readonly<{ name: string; bio: string }>;

export const maxNameLength = 50;
export const maxBioLength = 150;

/** One line, without extra spaces. */
export function tidyLine(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

/** What to fix, by box. The server checks the same again, and tidies what it saves. */
export function findProfileMistakes({ name, bio }: ProfileFields): Partial<ProfileFields> {
  return {
    ...(tidyLine(name) === "" && { name: "Enter your name." }),
    ...(tidyLine(bio).length > maxBioLength && { bio: `Use ${maxBioLength} characters at most.` }),
  };
}
