import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.url(),
  BETTER_AUTH_SECRET: z.string().min(1),
  BETTER_AUTH_URL: z.url(),
  DISCORD_CLIENT_ID: z.string().min(1),
  DISCORD_CLIENT_SECRET: z.string().min(1),
  BOT_API_URL: z.url(),
  BOT_API_AUTHORIZATION: z.string().min(1),
});

// Checked when the server starts, not on import: `next build` runs without these values
export const checkEnv = () => schema.parse(process.env);

export const env = process.env as unknown as z.infer<typeof schema>;
