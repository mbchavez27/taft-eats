/** A whole number that is always the same for the same name, and very different for similar names. */
export function numberFromName(name: string): number {
  let number = 2166136261;
  for (const letter of name) number = Math.imul(number ^ (letter.codePointAt(0) ?? 0), 16777619);
  // The last steps mix it again, or short names would end up close together.
  number = Math.imul(number ^ (number >>> 15), 2246822507);
  return (number ^ (number >>> 13)) >>> 0;
}
