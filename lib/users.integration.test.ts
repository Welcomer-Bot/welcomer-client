import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { deleteUserWithoutSession } from "@/lib/users";

vi.mock("server-only", () => ({}));

const createUser = (id: string, ...expiresInMs: number[]) =>
  prisma.user.create({
    data: {
      id,
      name: id,
      email: `${id}@test.invalid`,
      sessions: {
        create: expiresInMs.map((ms, i) => ({
          id: `${id}-${i}`,
          token: `${id}-${i}`,
          expiresAt: new Date(Date.now() + ms),
        })),
      },
    },
  });
const userIds = async () =>
  (await prisma.user.findMany({ orderBy: { id: "asc" } })).map((user) => user.id);
const HOUR = 3_600_000;

beforeEach(() => prisma.user.deleteMany());
afterAll(() => prisma.$disconnect());

describe("deleteUserWithoutSession", () => {
  it("deletes only the given user when all their sessions have expired", async () => {
    await createUser("gone", -HOUR);
    await createUser("other");

    await deleteUserWithoutSession("gone");

    expect(await userIds()).toEqual(["other"]);
  });

  it("keeps a user who still has a valid session", async () => {
    await createUser("signed-in", -HOUR, HOUR);

    await deleteUserWithoutSession("signed-in");

    expect(await userIds()).toEqual(["signed-in"]);
  });
});
