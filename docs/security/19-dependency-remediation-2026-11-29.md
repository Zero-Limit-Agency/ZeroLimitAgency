# Dependency remediation — 29 November 2026

## Scope and patch

The npm advisory report against Agency commit `ef48d6f6aa94e742af6e2a0505f40931dae9f3b1` identified eight affected packages: one critical, four high and three moderate. This release updates the shared Agency/TV runtime; it does not change the separate NOW application, database policies, secrets, or TV content.

| Dependency path | Previous resolution | Corrected resolution |
| --- | --- | --- |
| Next.js | 14.2.35 | 16.4.6 |
| Next.js → PostCSS | 8.4.31 | 8.5.34 |
| PostCSS → nanoid | 3.3.11 | 3.3.20 |
| PostCSS → source-map-js | 1.2.1 | 1.2.4 |
| Supabase Realtime / OpenAI → ws | 8.20.0 | 8.23.1 |
| Resend | 6.12.2 | 6.41.0 |
| Resend → svix → uuid | 1.90.0 → 10.0.0 | Removed by Resend update |

Next.js 16.4.6 supports the installed React 18 release and requires Node 20.9 or newer. The repository targets Node 20. Next.js 15.5.29 cleared the audit but caused intermittent browser hydration failures and stale workspace state. Next.js 16 passed the existing desktop and mobile reliability suite. The migration awaits Next's route parameters, search parameters and cookie store. The scoped PostCSS override and compatible WebSocket resolution carry forward the dependency corrections.

The advisory report includes Next.js (GHSA-pc58-hwjq-p385), PostCSS `<=8.5.22`, nanoid `<3.3.18`, source-map-js `<1.2.2` (GHSA-68fv-2mgg-jv7q), WebSocket `<8.21.0` (GHSA-96hv-2xvq-fx4p), and uuid `<11.1.1` (GHSA-w5hq-g745-h8pq). The lockfile contains no remaining affected copies reported by npm at verification time.

## Navigation compatibility

The first Next.js 15 browser run reproduced a stalled confirmation redirect: the session import succeeded, but `router.replace()` immediately followed by `router.refresh()` cancelled the destination RSC navigation. Removing that immediate refresh made the complete desktop/mobile entry suite pass. Session-changing forms, provisioning, invitation acceptance and admin deletion retain their destination navigation without a competing refresh. The dynamic destination pages continue to fetch authenticated data on the server without a data cache. Archiving or restoring an Agency workspace now reloads its settings page after success. In the browser test, Next.js 15 could otherwise keep the previous shell visible after the database accepted the change. Other same-page refreshes remain in place. Existing browser suites cover confirmation, login, logout, invitations, provisioning and denied access; their assertions were not weakened.

## Verification

- Node 20 install, security tests and production build, including the framework type validation. Next.js 16 does not run lint during its build and the repository has no separate lint command.
- `npm audit` and `npm audit --omit=dev`: zero reported vulnerabilities after remediation, against eight before.
- Independent read-only review: dependency graph, corrected versions, runtime peers and Next.js/Resend compatibility.
- Browser regression suites: see the associated pull request for final results.

Original lockfile SHA-256: `5eb24fdc6c55ffadec1362a8a486778765445a357c377e1152d637ac9c0a2c91`.

Corrected lockfile SHA-256: `77521ceb4e7a04119934d81964c9148de8dc512e8046e29751dd8bffeb7f124b`.

An advisory report checks known dependency vulnerabilities; zero alerts does not establish the absence of application vulnerabilities. The requested hosted Codex Security scan could not be run because its scan tools were unavailable in this session. Local browser tests use isolated service fixtures, not production credentials or live email delivery. Production deployment status must be checked separately from the committed fix.
