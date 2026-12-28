import { describe, expect, it } from "vitest";
import { photoOf, pickPhotos, readPickedPhotos } from "~/features/restaurants/domain/new-photo.domain";

const photo = { type: "image/jpeg", size: 1000 };

describe("pickPhotos", () => {
  it("takes photos", () => expect(pickPhotos([photo, photo], 3, 3)).toEqual({ taken: [photo, photo] }));

  it("leaves out other files, but keeps the good ones", () => {
    const result = pickPhotos([{ type: "application/pdf", size: 1 }, { type: "image/svg+xml", size: 1 }, photo], 3, 3);
    expect(result).toEqual({ taken: [photo], mistake: "Only JPEG, PNG and WebP photos work." });
  });

  it("leaves out photos that are too large", () => {
    const limit = 10 * 1024 * 1024;
    expect(pickPhotos([{ ...photo, size: limit }], 3, 3).mistake).toBeUndefined();
    expect(pickPhotos([{ ...photo, size: limit + 1 }], 3, 3)).toEqual({ taken: [], mistake: "A photo can be up to 10 MB." });
  });

  it("stops at 3, with the ones picked before", () => {
    expect(pickPhotos([photo, photo], 1, 3)).toEqual({ taken: [photo], mistake: "Only 3 photos fit." });
  });
});

describe("readPickedPhotos", () => {
  const saved = { key: "a", url: "blob:a", id: "one" };
  const sending = { key: "b", url: "blob:b" };
  const failed = { ...sending, problem: "No connection." };

  it("gives the addresses of saved photos", () => {
    expect(readPickedPhotos([saved], "Add one.")).toEqual({ photos: [photoOf("one")] });
    expect(photoOf("one").small).toBe("/photos/one/small");
  });

  it.each([
    ["there are none", [], "Add one."],
    ["one is still on its way", [saved, sending], "Your photos are still being saved. Wait a moment, then try again."],
    ["one failed", [saved, sending, failed], "One photo wasn't saved. Try it again, or remove it."],
    ["our server lost one", [{ ...saved, problem: "Gone." }], "One photo wasn't saved. Try it again, or remove it."],
  ])("says what to do when %s", (_, picked, mistake) => {
    expect(readPickedPhotos(picked, "Add one.").mistake).toBe(mistake);
  });
});
