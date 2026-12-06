import { isLegacyAccountSetupEnabled } from "@/lib/zero-limit-id/environment";
import { isSafeTeamInvitationReturnPath, teamInvitationReturnPath } from "@/lib/security/internal-return-url";
import { redirect } from "next/navigation";
import { IdentityShell } from "@/components/identity/identity-shell";
import { IdentityUnavailable } from "@/components/identity/identity-unavailable";
import { OnboardingForm } from "@/components/identity/onboarding-form";
import { reportProfileDataAccessError } from "@/lib/zero-limit-id/diagnostics";
import { AuthenticationRequiredError, ensureCurrentProfile } from "@/lib/zero-limit-id/profile";

export default async function Page(props) {
  const searchParams = await props.searchParams;
  let profile;
  try {
    profile = await ensureCurrentProfile();
  } catch (error) {
    if (error instanceof AuthenticationRequiredError) redirect("/connexion");
    const correlationId = reportProfileDataAccessError(error, "/identite/onboarding");
    if (correlationId) return <IdentityUnavailable correlationId={correlationId} />;
    throw error;
  }
  const next = teamInvitationReturnPath(searchParams?.next);
  const legacySetup = isLegacyAccountSetupEnabled();
  const invited = isSafeTeamInvitationReturnPath(next);
  if (profile.onboarding_completed_at || (!legacySetup && !invited)) redirect(next);
  return <IdentityShell current title="Bienvenue" subtitle="Renseignez votre profil Zero Limit.">
    <OnboardingForm profile={profile} next={next} fixedIntent={!legacySetup && invited ? "team" : undefined} />
  </IdentityShell>;
}
