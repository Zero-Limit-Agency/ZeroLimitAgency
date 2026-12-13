import { NextResponse } from "next/server";

import { clearClientAuthCookies, getClientSession, revokeSupabaseSession } from "@/lib/auth/client-auth";

export const runtime = "nodejs";

export async function POST(request) {
  const session = await getClientSession();
  await revokeSupabaseSession(session?.accessToken);
  const response = NextResponse.redirect(new URL("/connexion", request.url), 303);

  clearClientAuthCookies(response);
  response.cookies.set("zl_site_preview", "", { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 });
  return response;
}
