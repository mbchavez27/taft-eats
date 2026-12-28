import { beforeEach, vi } from "vitest";

/** Unit tests never reach a server, so they can't change anything real. A test that needs an answer makes its own. */
beforeEach(() => {
  vi.stubGlobal("fetch", () => {
    throw new Error("Unit tests can't use the network. Use a fake answer.");
  });
});
