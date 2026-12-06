import { NextResponse } from "next/server";
import { setClientAuthCookies, signInClientWithPassword } from "@/lib/auth/client-auth";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { getClientWorkspaceContext } from "@/lib/auth/client-access";
import { productAccess } from "@/lib/auth/product-access";

export async function POST(request) {
  const limited = await checkRateLimit(request, { key: "id-login", limit: 10, windowMs: 60000 });
  if (limited) return limited;
  const body = await request.json().catch(() => ({}));
  const email = String(body?.email || "").trim().toLowerCase();
  const password = String(body?.password || "");
  if (!email || !password) return NextResponse.json({ success: false, error: "Email et mot de passe requis." }, { status: 400 });

  const result = await signInClientWithPassword({ email, password });
  if (!result.ok || !result.data?.access_token || result.data?.is_demo) return NextResponse.json({ success: false, error: "Email ou mot de passe incorrect." }, { status: 401 });

  let { home: redirectTo } = await productAccess(result.data.user);
  if (!redirectTo) {
    const legacyClient = await getClientWorkspaceContext(result.data.user);
    redirectTo = legacyClient.access?.application_id ? "/espace-client" : "/espace?entree=1";
  }
  const response = NextResponse.json({ success: true, redirectTo });
  setClientAuthCookies(response, result.data);
  return response;
}
