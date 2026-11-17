# Campus access — isolated preparation, NOT activated

No public route, provider, account, invitation, hosted migration or service has
been created. Vite already denies all `academy-local` files. `/academia`, site
navigation, WhatsApp and the official manual remain unchanged.

## Working locally

- `AccessForm.tsx`: reusable email/password form with accessible labels, password
  visibility, busy/error states and password clearing after submission. No signup
  or persisted credentials. With no adapter it explicitly reports unavailable;
  it NEVER grants a demo session or course access.
- `contracts.ts`: input validation and injectable sign-in boundary. No auth SDK.
- `access.server.ts`: fail-closed orchestration for a FUTURE server handler.
  Requires provider-revalidated identity plus a user-scoped RLS client. Calls
  existing `academy_can_access_program(target_program)` on every read BEFORE
  loading private content. It does not trust a user ID, role or localStorage.
- Invitation preparation requires the existing `academy_is_admin()` helper and
  manual payment confirmation. Produces a request marked `prepared-not-sent`;
  no write/send/account operation exists. No self-registration surface exists.

These contracts are not a connected auth system, protected HTTP route or JWT
validator. A `.server.ts` filename alone is NOT a server boundary. Do not import
this module into a browser graph. Future integration must use a server handler
and load private content only there, after verification, then supply authorized
data to the existing course reader. HTTP responses must use `Cache-Control:
private, no-store`; caches must be canceled/cleared before logout. Revocation
cannot recall content already read or downloaded.

## Local verification

```sh
bun test academy-local/access/access.test.ts
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s database/academy/tests -v
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s academy-local/course -p 'test_*.py' -v
```

Access tests use explicit test doubles, NOT genuine authentication. Existing
20 database tests exercise the actual draft SQL with fictional identities in
disposable PostgreSQL. UI checks use a temporary harness outside the app, no
official course data, no persistent session and no provider calls.

## Required before the first real student

Separately authorize a provider and its recurring costs, enable email/password,
disable public signup at the provider (not merely hide the button), apply the
existing reviewed draft, establish and independently verify the first admin,
connect the sign-in adapter, protected route gate and authenticated server
handler, and store the manual privately. Implement privileged invitation/account
creation with provider-managed activation/recovery, trusted payment confirmation,
profile/role/enrollment writes and retry/rollback handling. No profile signup
trigger that enables public enrollment is permitted in this invitation-only flow.
Verify real JWTs, direct endpoint denials, expired/revoked sessions, student
isolation, expired/revoked enrollment, invitation use/expiry, password activation,
recovery, logout/cache cleanup and course readback end-to-end. None of these
hosted settings or real-user flows has been verified here.

No recurring cost was activated. The 7.25-credit development cap is not a
provider spending cap; exact remaining credits require billing telemetry.