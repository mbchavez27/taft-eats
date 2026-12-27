import { describe, expect, it } from "vitest";
import { nameFromEmail, readSignIn, readSignUp } from "~/features/account/domain/credentials.domain";

const typed = { name: "Ana Cruz", email: "ana@example.com", password: "12345678" };

describe("readSignUp", () => {
  it("tidies the name and email, and never passes the password on", () => {
    expect(readSignUp({ ...typed, name: "  Ana   Cruz ", email: " ana@example.com " })).toEqual({
      ok: true,
      name: "Ana Cruz",
      email: "ana@example.com",
    });
  });

  it("names every mistake at once", () => {
    const result = readSignUp({ name: " ", email: "", password: "" });
    expect(result).toEqual({
      ok: false,
      mistakes: { name: "Enter your name.", email: "Enter your email.", password: "Use at least 8 characters." },
    });
  });

  it.each(["ana", "ana@", "@example.com", "ana@example", "ana cruz@example.com", "ana@@example.com"])("doesn't take %j as an email", (email) =>
    expect(readSignUp({ ...typed, email })).toEqual({ ok: false, mistakes: { email: "Enter a full email, such as ana@gmail.com." } }),
  );

  it("needs 8 characters in a password, and counts spaces", () => {
    expect(readSignUp({ ...typed, password: "1234567" })).toEqual({ ok: false, mistakes: { password: "Use at least 8 characters." } });
    expect(readSignUp({ ...typed, password: "a b c d " }).ok).toBe(true);
  });
});

describe("readSignIn", () => {
  it("takes any password, because an old one may follow other rules", () => {
    expect(readSignIn({ email: "ana@example.com", password: "short" })).toEqual({ ok: true, email: "ana@example.com" });
  });

  it("names every mistake at once", () => {
    expect(readSignIn({ email: "", password: "" })).toEqual({
      ok: false,
      mistakes: { email: "Enter your email.", password: "Enter your password." },
    });
  });
});

describe("nameFromEmail", () => {
  it("is the part before the @", () => expect(nameFromEmail("ana.cruz@example.com")).toBe("ana.cruz"));
});
