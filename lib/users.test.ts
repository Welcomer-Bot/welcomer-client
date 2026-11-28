import { describe, expect, it, vi } from "vitest";
import { deleteUserWithoutSession } from "@/lib/users";

const deleteMany = vi.hoisted(() => vi.fn());
vi.mock("@/lib/prisma", () => ({ prisma: { user: { deleteMany } } }));

describe("deleteUserWithoutSession", () => {
  it("deletes the user only if no session is still valid", async () => {
    await deleteUserWithoutSession("u1");

    expect(deleteMany).toHaveBeenCalledWith({
      where: { id: "u1", sessions: { none: { expiresAt: { gt: expect.any(Date) } } } },
    });
  });
});
