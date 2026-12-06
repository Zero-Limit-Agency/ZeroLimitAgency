import { notFound } from "next/navigation";
import { adminPageContext } from "@/lib/auth/admin-page";
import { TvEditor } from "@/components/admin/tv-editor";

export default async function TvPage() {
  const { access } = await adminPageContext();
  if (!access.products.tv?.includes("read")) notFound();
  return <TvEditor permissions={access.products.tv} />;
}
