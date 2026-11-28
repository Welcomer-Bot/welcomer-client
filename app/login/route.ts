import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { toSafePath } from "@/lib/safe-redirect";

export async function GET(request: NextRequest) {
  // Read request data outside `try`: Next.js signals dynamic rendering by throwing here
  const callbackURL = toSafePath(request.nextUrl.searchParams.get("next"), "/dashboard");
  const requestHeaders = await headers();

  if (await auth.api.getSession({ headers: requestHeaders })) redirect(callbackURL);

  try {
    const { headers: authHeaders, response } = await auth.api.signInSocial({
      body: { provider: "discord", callbackURL },
      headers: requestHeaders,
      returnHeaders: true,
    });
    if (!response.url) throw new Error("Discord sign-in returned no URL");

    const toDiscord = NextResponse.redirect(response.url);
    for (const cookie of authHeaders.getSetCookie()) {
      toDiscord.headers.append("set-cookie", cookie);
    }
    return toDiscord;
  } catch (error) {
    console.error("Discord sign-in failed", error);
    return new NextResponse("Sign-in is unavailable", { status: 500 });
  }
}
