import { prisma } from "./prisma";

export async function deleteUserWithoutSession(userId: string) {
  await prisma.user.deleteMany({
    where: { id: userId, sessions: { none: { expiresAt: { gt: new Date() } } } },
  });
}
