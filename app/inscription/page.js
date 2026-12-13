import { IdentityAuthForm } from "@/components/identity/auth-form";
import { IdentityShell } from "@/components/identity/identity-shell";
import { teamInvitationReturnPath } from "@/lib/security/internal-return-url";

export const metadata = { title: "Créer un compte | Zero Limit" };

export default async function InscriptionPage(props) {
  const searchParams = await props.searchParams;
  const next = teamInvitationReturnPath(searchParams?.next);
  return <IdentityShell current title="Créez votre compte." subtitle="Créez votre compte avec votre adresse e-mail.">
    <IdentityAuthForm mode="signup" redirectTo={next} />
  </IdentityShell>;
}
