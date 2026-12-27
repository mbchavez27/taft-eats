import { describe, expect, it } from "vitest";
import { pickPhotos } from "~/features/restaurants/domain/new-photo.domain";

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
