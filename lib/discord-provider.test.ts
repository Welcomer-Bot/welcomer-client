import { discord } from "better-auth/social-providers";
import { describe, expect, it } from "vitest";
import { discordProvider } from "@/lib/discord-provider";

describe("discordProvider", () => {
  it("asks Discord for identify and guilds only", async () => {
    const url = await discord({ ...discordProvider, clientId: "id", clientSecret: "secret" }).createAuthorizationURL({
      state: "state",
      codeVerifier: "verifier",
      redirectURI: "http://localhost:3000/api/auth/callback/discord",
    });

    expect(url?.toString()).toContain("scope=identify+guilds&");
  });
});
