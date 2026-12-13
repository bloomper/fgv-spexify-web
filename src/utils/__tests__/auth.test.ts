import { describe, expect, it } from "vitest";
import {
  appendLogoutParams,
  extractRolesFromClaims,
  hasAccess,
  isAdmin,
  isEditor,
  loginHref,
  normalizeTheme,
  returnPath,
  silentLoginHref,
} from "@/utils/auth";

describe("extractRolesFromClaims", () => {
  it("reads the fgv-spexify client roles only", () => {
    expect(
      extractRolesFromClaims({
        resource_access: {
          "fgv-spexify": { roles: ["USER", "editor", "ADMIN", "USER", "SPEXFLIX"] },
          "fgv-spexregister": { roles: ["ADMIN"] },
        },
      })
    ).toEqual(["USER", "EDITOR", "ADMIN"]);
  });

  it("gives no roles without the claim", () => {
    expect(extractRolesFromClaims({})).toEqual([]);
    expect(extractRolesFromClaims({ resource_access: { "fgv-spexregister": { roles: ["USER"] } } })).toEqual([]);
  });
});

describe("role helpers", () => {
  it("tells access, editors and admins apart", () => {
    expect(hasAccess(["USER"])).toBe(true);
    expect(hasAccess(["ADMIN"])).toBe(false);
    expect(isEditor(["USER", "EDITOR"])).toBe(true);
    expect(isEditor(["USER", "ADMIN"])).toBe(true);
    expect(isEditor(["EDITOR"])).toBe(false);
    expect(isAdmin(["USER", "EDITOR"])).toBe(false);
    expect(isAdmin(["USER", "ADMIN"])).toBe(true);
  });
});

describe("normalizeTheme", () => {
  it("accepts known themes only", () => {
    expect(normalizeTheme("dark")).toBe("dark");
    expect(normalizeTheme("light")).toBe("light");
    expect(normalizeTheme("system")).toBe("system");
    expect(normalizeTheme("neon")).toBeUndefined();
    expect(normalizeTheme(undefined)).toBeUndefined();
  });
});

describe("appendLogoutParams", () => {
  const endSession = "https://kc.example/realms/r/protocol/openid-connect/logout";

  it("returns the URL untouched when there is nothing to append", () => {
    expect(appendLogoutParams(endSession)).toBe(endSession);
  });

  it("appends locale and theme", () => {
    const url = new URL(appendLogoutParams(endSession, "sv", "dark"));

    expect(url.searchParams.get("ui_locales")).toBe("sv");
    expect(url.searchParams.get("theme")).toBe("dark");
  });

  it("preserves the params Better Auth already put on the URL", () => {
    const withHint = `${endSession}?id_token_hint=abc&post_logout_redirect_uri=https%3A%2F%2Fapp.example`;

    const url = new URL(appendLogoutParams(withHint, "en"));

    expect(url.searchParams.get("id_token_hint")).toBe("abc");
    expect(url.searchParams.get("post_logout_redirect_uri")).toBe("https://app.example");
    expect(url.searchParams.get("ui_locales")).toBe("en");
    expect(url.searchParams.get("theme")).toBeNull();
  });
});

describe("coming back after logging in", () => {
  it("keeps a path in this application with its query and fragment", () => {
    expect(returnPath("/pages/42?tab=2#roles")).toBe("/pages/42?tab=2#roles");
    expect(returnPath("/")).toBe("/");
  });

  it("never leads to another site or to the API", () => {
    for (const value of [
      null,
      "",
      "pages",
      "//evil.example",
      "/\\evil.example",
      "/\t/evil.example",
      "/\n/evil.example",
      "https://evil.example/",
      "/api/auth/login",
    ]) {
      expect(returnPath(value)).toBe("/");
    }
  });

  it("builds the login addresses, leaving out the start page", () => {
    expect(loginHref("/pages/42?tab=2")).toBe("/api/auth/login?returnTo=%2Fpages%2F42%3Ftab%3D2");
    expect(loginHref("/")).toBe("/api/auth/login");
    expect(loginHref(null)).toBe("/api/auth/login");
    expect(silentLoginHref("/pages/42")).toBe("/api/auth/login?silent=1&returnTo=%2Fpages%2F42");
    expect(silentLoginHref("//evil.example")).toBe("/api/auth/login?silent=1");
  });
});
