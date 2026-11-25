import { headers } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { toSafePath } from "@/lib/safe-redirect";

// Visiting /login starts the Discord sign-in, with no intermediate page
export async function GET(request: NextRequest) {
  // Read request data outside `try`: Next.js signals dynamic rendering by throwing here
  const callbackURL = toSafePath(request.nextUrl.searchParams.get("next"));
  const requestHeaders = await headers();

  try {
    const { headers: authHeaders, response } = await auth.api.signInSocial({
      body: { provider: "discord", callbackURL },
      headers: requestHeaders,
      returnHeaders: true,
    });
    if (!response.url) throw new Error("Discord sign-in returned no URL");

    const redirect = NextResponse.redirect(response.url);
    for (const cookie of authHeaders.getSetCookie()) {
      redirect.headers.append("set-cookie", cookie);
    }
    return redirect;
  } catch (error) {
    console.error("Discord sign-in failed", error);
    return new NextResponse("Sign-in is unavailable", { status: 500 });
  }
}
