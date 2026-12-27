import { describe, expect, it } from "vitest";
import { schoolBadge } from "~/features/account/domain/school.domain";

describe("schoolBadge", () => {
  it.each([
    ["kai@dlsu.edu.ph", "DLSU"],
    ["Kai@DLSU.EDU.PH", "DLSU"],
    ["ana@benilde.edu.ph", "Benilde"],
    ["ana@students.benilde.edu.ph", "Benilde"],
    ["ana@ssc.edu.ph", "St. Scholastica's"],
    ["ana@up.edu.ph", "UP"],
    ["ana@post.upm.edu.ph", "UP Manila"],
    ["ana@ust.edu.ph", "Student"],
    ["ana@mit.edu", "Student"],
  ])("gives %s the badge %s", (email, badge) => expect(schoolBadge(email)).toBe(badge));

  it.each(["ana@gmail.com", "dlsu.edu.ph@gmail.com", "ana@dlsu.edu.ph.example.com", "ana@fakedu.ph", "ana@edu.ph"])(
    "gives %s no badge",
    (email) => expect(schoolBadge(email)).toBeUndefined(),
  );

  it("doesn't take a lookalike for the real school", () => expect(schoolBadge("ana@notdlsu.edu.ph")).toBe("Student"));
});
