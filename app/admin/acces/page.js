import { requireOwnerPage } from "@/lib/auth/admin-page";
import { AccessEditor } from "@/components/admin/access-editor";

export default async function AccessPage() {
  await requireOwnerPage();
  return <AccessEditor />;
}
