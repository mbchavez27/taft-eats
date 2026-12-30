import { describe, expect, it } from "vitest";
import { findNewPasswordMistakes, findSignInMistakes, findSignUpMistakes } from "~/features/account/domain/credentials.domain";

// fields_test.go checks the same cases on the server.

const typed = { name: "Ana Cruz", email: "ana@example.com", password: "sisig-rice" };

describe("findSignUpMistakes", () => {
  it("finds nothing when everything is right, also with spaces around the email", () => {
    expect(findSignUpMistakes({ ...typed, email: " ana@example.com " })).toEqual({});
  });

  it("names every mistake at once", () => {
    expect(findSignUpMistakes({ name: " ", email: "", password: "" })).toEqual({
      name: "Enter your name.",
      email: "Enter your email.",
      password: "Use at least 10 characters.",
    });
  });

  it.each(["ana", "ana@", "@example.com", "ana@example", "ana cruz@example.com", "ana@@example.com"])("doesn't take %j as an email", (email) =>
    expect(findSignUpMistakes({ ...typed, email })).toEqual({ email: "Enter a full email, such as ana@gmail.com." }),
  );

  it("needs 10 characters in a password, and counts spaces", () => {
    expect(findSignUpMistakes({ ...typed, password: "sisigrice" })).toEqual({ password: "Use at least 10 characters." });
    expect(findSignUpMistakes({ ...typed, password: "m a n g o " })).toEqual({});
  });
});

describe("findSignInMistakes", () => {
  it("takes any password, because an old one may follow other rules", () => {
    expect(findSignInMistakes({ email: "ana@example.com", password: "short" })).toEqual({});
  });

  it("names every mistake at once", () => {
    expect(findSignInMistakes({ email: "", password: "" })).toEqual({ email: "Enter your email.", password: "Enter your password." });
  });
});

describe("findNewPasswordMistakes", () => {
  it("needs the current one and a new one that is long enough", () => {
    expect(findNewPasswordMistakes({ current: "", next: "short" })).toEqual({
      current: "Enter your current password.",
      next: "Use at least 10 characters.",
    });
    expect(findNewPasswordMistakes({ current: "short", next: "mangoes and rice" })).toEqual({});
  });
});
