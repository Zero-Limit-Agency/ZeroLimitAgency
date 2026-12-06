import { AdminShell } from "@/components/admin/admin-shell";
import { adminPageContext } from "@/lib/auth/admin-page";
import "@/components/zero-limit-brand.css";

export default async function AdminLayout({ children }) {
  const { access, session } = await adminPageContext();
  return <AdminShell access={access} adminEmail={session.user.email}>{children}</AdminShell>;
}
