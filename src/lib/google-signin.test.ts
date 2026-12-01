import { describe, expect, it } from "vitest";

import { googleAuthRedirectUrl } from "./google-signin";

const ORIGIN = "https://gdpvision.com";

describe("googleAuthRedirectUrl", () => {
  it("returns to the public /auth route with no destination queued", () => {
    expect(googleAuthRedirectUrl(ORIGIN, null)).toBe(`${ORIGIN}/auth`);
  });

  it("carries a same-origin destination through the next parameter", () => {
    expect(googleAuthRedirectUrl(ORIGIN, "/admin/countries/ATG")).toBe(
      `${ORIGIN}/auth?next=%2Fadmin%2Fcountries%2FATG`,
    );
  });

  it("never targets a protected route directly", () => {
    const url = new URL(googleAuthRedirectUrl(ORIGIN, "/home"));
    expect(url.pathname).toBe("/auth");
    expect(url.searchParams.get("next")).toBe("/home");
  });

  it("drops protocol-relative and absolute destinations", () => {
    expect(googleAuthRedirectUrl(ORIGIN, "//evil.example")).toBe(`${ORIGIN}/auth`);
    expect(googleAuthRedirectUrl(ORIGIN, "https://evil.example/home")).toBe(
      `${ORIGIN}/auth`,
    );
  });

  it("stays on the same origin as the app", () => {
    const url = new URL(googleAuthRedirectUrl(ORIGIN, "/admin"));
    expect(url.origin).toBe(ORIGIN);
  });
});
