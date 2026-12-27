/** What someone typed in one box of a form, or nothing when it isn't there. */
export function readBox(typed: FormData, name: string): string {
  const text = typed.get(name);
  return typeof text === "string" ? text : "";
}
