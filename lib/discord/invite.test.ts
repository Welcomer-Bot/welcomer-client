import { describe, expect, it } from "vitest";
import { inviteUrl } from "@/lib/discord/invite";

describe("inviteUrl", () => {
  // R-SRV-1: the chosen server is preselected. R-SRV-2: view, send, embed links, attach files only
  it("asks for the needed permissions on the chosen server", () => {
    const url = new URL(inviteUrl("app", "42"));

    expect(url.origin + url.pathname).toBe("https://discord.com/oauth2/authorize");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      client_id: "app",
      scope: "bot applications.commands",
      permissions: "52224",
      guild_id: "42",
    });
  });
});
