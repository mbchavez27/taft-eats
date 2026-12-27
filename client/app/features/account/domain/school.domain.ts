/** Schools on or near Taft, whose badge has their own name. */
const knownSchools: readonly Readonly<{ domain: string; badge: string }>[] = [
  { domain: "dlsu.edu.ph", badge: "DLSU" },
  { domain: "benilde.edu.ph", badge: "Benilde" },
  { domain: "ssc.edu.ph", badge: "St. Scholastica's" },
  { domain: "arellano.edu.ph", badge: "Arellano" },
  { domain: "pcu.edu.ph", badge: "PCU" },
  { domain: "pwu.edu.ph", badge: "PWU" },
  { domain: "spumanila.edu.ph", badge: "St. Paul" },
  { domain: "eac.edu.ph", badge: "EAC" },
  { domain: "adamson.edu.ph", badge: "Adamson" },
  { domain: "pnu.edu.ph", badge: "PNU" },
  { domain: "tup.edu.ph", badge: "TUP" },
  { domain: "santaisabel.edu.ph", badge: "Santa Isabel" },
  { domain: "upm.edu.ph", badge: "UP Manila" },
  // Shared by every UP campus, so it can't tell who is from Manila.
  { domain: "up.edu.ph", badge: "UP" },
];

/** What the badge of a school email says, or nothing for other emails. Any other school gets "Student". */
export function schoolBadge(email: string): string | undefined {
  const domain = email.slice(email.lastIndexOf("@") + 1).toLowerCase();
  const known = knownSchools.find((school) => domain === school.domain || domain.endsWith(`.${school.domain}`));
  if (known) return known.badge;
  // Such as mit.edu or ust.edu.ph, but not edu.ph alone or edu.ph.example.com.
  return /[^.]\.edu(\.[a-z]{2})?$/.test(domain) ? "Student" : undefined;
}
