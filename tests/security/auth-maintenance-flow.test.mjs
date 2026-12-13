import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { buildAuthRedirectUrl, resolveAuthRedirectOrigin } from "../../lib/auth/deployment-url.js";
import { teamInvitationReturnPath } from "../../lib/security/internal-return-url.js";

test("Preview Auth redirects use the trusted Vercel deployment URL without hardcoding", () => {
  const environment = {
    VERCEL_ENV: "preview",
    VERCEL_URL: "z0agency-git-fix-acme.vercel.app",
    NEXT_PUBLIC_APP_URL: "https://zerolimit.agency",
    NODE_ENV: "production"
  };
  assert.equal(resolveAuthRedirectOrigin(environment, "https://evil.example"), "https://z0agency-git-fix-acme.vercel.app");
  assert.equal(buildAuthRedirectUrl("/confirmation?next=%2Fidentite", environment), "https://z0agency-git-fix-acme.vercel.app/confirmation?next=%2Fidentite");
});

test("production Auth redirects keep the configured canonical origin", () => {
  const environment = { VERCEL_ENV: "production", NEXT_PUBLIC_APP_URL: "https://zerolimit.agency", NODE_ENV: "production" };
  assert.equal(resolveAuthRedirectOrigin(environment, "https://evil.example"), "https://zerolimit.agency");
});

test("production Auth redirects fall back to the trusted Vercel production domain", () => {
  const environment = {
    VERCEL_ENV: "production",
    VERCEL_PROJECT_PRODUCTION_URL: "z0agency.vercel.app",
    NODE_ENV: "production"
  };
  assert.equal(resolveAuthRedirectOrigin(environment, "https://evil.example"), "https://z0agency.vercel.app");
});

test("Agency production can issue confirmation and recovery links without deployment URLs", () => {
  const environment = { VERCEL_ENV: "production", NODE_ENV: "production" };
  assert.equal(buildAuthRedirectUrl("/confirmation?next=%2Fespace", environment, "https://evil.example/api/id/signup"), "https://zerolimit.agency/confirmation?next=%2Fespace");
  assert.equal(buildAuthRedirectUrl("/nouveau-mot-de-passe", environment), "https://zerolimit.agency/nouveau-mot-de-passe");
});

test("local Auth redirects only accept loopback request origins", () => {
  const environment = { VERCEL_ENV: "development", NEXT_PUBLIC_APP_URL: "https://evil.example", NODE_ENV: "development" };
  assert.equal(resolveAuthRedirectOrigin(environment, "http://localhost:4321/api/id/signup"), "http://localhost:4321");
  assert.equal(resolveAuthRedirectOrigin(environment, "http://127.0.0.1:3000/api/id/signup"), "http://127.0.0.1:3000");
  assert.equal(resolveAuthRedirectOrigin(environment, "http://[::1]:3000/api/id/signup"), "http://[::1]:3000");
  assert.equal(resolveAuthRedirectOrigin(environment, "https://evil.example/api/id/signup"), "http://localhost:3000");
});

test("Auth redirect origin rejects host poisoning and unsafe internal destinations", () => {
  assert.throws(() => resolveAuthRedirectOrigin({ VERCEL_ENV: "preview", VERCEL_URL: "evil.example", NODE_ENV: "production" }, "https://evil.example"));
  assert.throws(() => resolveAuthRedirectOrigin({ VERCEL_ENV: "preview", VERCEL_URL: "vercel.app", NODE_ENV: "production" }, "https://evil.example"));
  assert.throws(() => buildAuthRedirectUrl("//evil.example", { NEXT_PUBLIC_APP_URL: "https://zerolimit.agency", NODE_ENV: "production" }));
  assert.throws(() => buildAuthRedirectUrl("https://evil.example", { NEXT_PUBLIC_APP_URL: "https://zerolimit.agency", NODE_ENV: "production" }));
  assert.equal(teamInvitationReturnPath("https://evil.example"), "/espace?entree=1");
  assert.equal(teamInvitationReturnPath("//evil.example"), "/espace?entree=1");
  assert.equal(teamInvitationReturnPath("%2F%2Fevil.example"), "/espace?entree=1");
  assert.equal(teamInvitationReturnPath("/invitation/team/abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMN"), "/invitation/team/abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMN");
});

test("maintenance is enforced by the middleware gate, never page-local, and keeps identity routes reachable", () => {
  for (const path of ["app/page.js", "app/connexion/page.js", "app/inscription/page.js", "app/mot-de-passe-oublie/page.js", "app/confirmation/page.js", "app/nouveau-mot-de-passe/page.js", "app/invitation/team/[token]/page.js"]) {
    assert.doesNotMatch(readFileSync(path, "utf8"), /MaintenanceScreen|getMaintenanceModeState|getUserRole|isAdminUser|currentUser/, path + " ne décide pas de la maintenance et n'a pas de contournement par session");
  }
  const middleware = readFileSync("middleware.js", "utf8");
  assert.match(middleware, /decideGate/);
  assert.match(middleware, /status: 503/);
  assert.match(middleware, /Retry-After/);
  assert.ok(middleware.indexOf("isTvHost(request)") < middleware.indexOf("decideGate({"), "la branche TV reste prioritaire et indépendante");
  assert.match(middleware, /matcher: \["\/\(\(\?!_next\/static\|_next\/image\)\.\*\)"\]/);
  assert.doesNotMatch(middleware, /getUserRole|isAdminUser|platformOwner/, "aucun contournement par rôle");
});

test("confirmation and reset use the trusted URL resolver and required session endpoints", () => {
  const signup = readFileSync("app/api/id/signup/route.js", "utf8");
  const confirmation = readFileSync("components/identity/confirmation-session.jsx", "utf8");
  const reset = readFileSync("app/api/id/forgot-password/route.js", "utf8");
  const legacyReset = readFileSync("app/api/auth/forgot-password/route.js", "utf8");
  const activation = readFileSync("lib/auth/client-activation.js", "utf8");
  assert.match(signup, /buildAuthRedirectUrl\(confirmationPath, process\.env, request\.url\)/);
  assert.match(confirmation, /requestCoreJson\("\/api\/id\/session"/);
  assert.match(confirmation, /teamInvitationReturnPath/);
  assert.match(reset, /buildAuthRedirectUrl\("\/nouveau-mot-de-passe"/);
  assert.match(legacyReset, /buildAuthRedirectUrl\("\/connexion\/definir-mot-de-passe"/);
  assert.match(activation, /buildAuthRedirectUrl\("\/connexion\/definir-mot-de-passe"\)/);
});
