import { requireOwnerApiSession, isUuidLike } from "@/lib/auth/api-guards";
import { validPermissions } from "@/lib/auth/product-permissions";
import { buildAuthRedirectUrl } from "@/lib/auth/deployment-url";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { supabaseServerRequest } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";

const fail = (error, status) => Response.json({ error }, { status });

export async function GET() {
  const guard = await requireOwnerApiSession();
  if (!guard.ok) return guard.response;
  const [accounts, journal] = await Promise.all([
    supabaseServerRequest(
      "/rest/v1/product_admin_access?select=user_id,product,permissions&order=user_id,product",
      { useServiceRole: true },
    ),
    supabaseServerRequest(
      "/rest/v1/audit_logs?select=created_at,actor_user_id,action,resource_id&order=created_at.desc&limit=100",
      { useServiceRole: true },
    ),
  ]);
  if (!accounts.ok || !journal.ok)
    return fail("Lecture des accès indisponible.", 503);
  return Response.json({ accounts: accounts.data, journal: journal.data });
}

export async function POST(request) {
  const guard = await requireOwnerApiSession();
  if (!guard.ok) return guard.response;
  const limited = await checkRateLimit(request, {
    key: "owner-product-access",
    limit: 20,
    windowMs: 60000,
  });
  if (limited) return limited;
  const body = await request.json().catch(() => null);
  if (!body || !validPermissions(body.product, body.permissions))
    return fail("Permissions invalides.", 400);
  let target = body.userId;
  if (!target) {
    const email = String(body.email || "")
      .trim()
      .toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !body.permissions.length)
      return fail("Compte invalide.", 400);
    const lookup =
      await createSupabaseAdminClient().auth.findUserByEmail(email);
    if (!lookup.ok) return fail("Recherche du compte indisponible.", 503);
    target = lookup.data?.id;
    if (!target && body.invite === true) {
      const redirect = buildAuthRedirectUrl(
        "/nouveau-mot-de-passe",
        process.env,
        request.url,
      );
      const invite = await supabaseServerRequest(
        `/auth/v1/invite?redirect_to=${encodeURIComponent(redirect)}`,
        {
          method: "POST",
          useServiceRole: true,
          body: { email },
        },
      );
      if (!invite.ok) return fail("L’invitation a échoué.", 503);
      target = invite.data?.id;
    }
  }
  if (!isUuidLike(target))
    return fail(
      "Compte introuvable. Vérifiez l’adresse ou activez l’invitation.",
      400,
    );
  const result = await supabaseServerRequest(
    "/rest/v1/rpc/set_product_admin_access",
    {
      method: "POST",
      useServiceRole: true,
      body: {
        actor: guard.session.user.id,
        target_user: target,
        target_product: body.product,
        grants: body.permissions,
      },
    },
  );
  if (!result.ok)
    return fail(
      "Accès non enregistré. Vérifiez le compte puis réessayez.",
      503,
    );
  return Response.json({ success: true });
}
