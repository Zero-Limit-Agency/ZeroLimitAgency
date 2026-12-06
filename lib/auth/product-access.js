import "server-only";
import { resolveOwnerSession } from "@/lib/owner/access";
import { OwnerAccessError } from "@/lib/owner/errors";
import { DEMO_CLIENT_USER_ID } from "@/lib/auth/demo-client";
import { supabaseServerRequest } from "@/lib/supabase/server";
import {
  productPermissions,
  validPermissions,
} from "@/lib/auth/product-permissions";

export async function platformOwner(user) {
  if (!user?.id || user.id === DEMO_CLIENT_USER_ID) return false;
  try {
    await resolveOwnerSession({ user });
    return true;
  } catch (error) {
    if (error instanceof OwnerAccessError) return false;
    throw error;
  }
}

export async function productAccess(user) {
  const empty = { owner: false, products: {}, home: null };
  if (!user?.id || user.id === DEMO_CLIENT_USER_ID) return empty;
  if (await platformOwner(user))
    return {
      owner: true,
      products: { tv: Object.keys(productPermissions.tv) },
      home: "/admin",
    };
  const result = await supabaseServerRequest(
    `/rest/v1/product_admin_access?user_id=eq.${encodeURIComponent(user.id)}&select=product,permissions`,
    { useServiceRole: true },
  );
  if (!result.ok || !Array.isArray(result.data))
    throw new Error("Lecture des délégations indisponible.");
  const products = Object.fromEntries(
    result.data
      .filter(
        (row) =>
          validPermissions(row.product, row.permissions) &&
          row.permissions.length,
      )
      .map((row) => [row.product, row.permissions]),
  );
  const home =
    products.tv && !products.ai
      ? "/admin/tv"
      : Object.keys(products).length
        ? "/admin/produits"
        : null;
  return { owner: false, products, home };
}
