import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { getClientSession } from "@/lib/auth/client-auth";
import { productAccess } from "@/lib/auth/product-access";

export const adminPageContext = cache(async () => {
  const session = await getClientSession();
  if (!session?.user || session.isDemo) redirect("/connexion");
  const access = await productAccess(session.user);
  if (!access.home) redirect("/connexion");
  return { session, access };
});

export async function requireOwnerPage() {
  const { access } = await adminPageContext();
  if (!access.owner) notFound();
}
