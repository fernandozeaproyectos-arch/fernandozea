# Academy foundation — local draft only

Status: applied and tested ONLY in a disposable local PostgreSQL 17 database;
NOT deployed. No Cloud, real auth accounts, private files, invitations, lessons
or public-page changes are included. Test fixtures are temporary and deleted.
The `drafts` folder is intentionally outside hosted migration discovery paths.
Do not move or apply it without a separately approved task.

## Tables

- `academy_profiles`: auth user ID, full and preferred names, creation time.
  No passwords, roles or diagnostic fields. Profile creation is privileged;
  there is no signup trigger in this phase.
- `academy_user_roles`: user ID + admin/instructor/student role; composite key.
  Multiple explicit roles are supported, but none is assigned by default.
- `academy_programs`: ID, unique slug, title, enabled flag (false by default).
  No lesson or manual content; no invented program rows.
- `academy_enrollments`: student, program, active/suspended/revoked status,
  start and optional expiry. Default suspended; one enrollment per program/user.
- `academy_instructor_assignments`: instructor assigned to a specific enrollment.

All tables have explicit grants, RLS and no anonymous access. Relationships use
foreign keys. Triggers require student/instructor roles for the corresponding
relationships; access helpers re-check current roles on every query.

## Access contract

- Students read/update only their profile names, and read their own enrollment
  status. Profile ownership alone does not grant program access.
- Enabled program access requires an active enrollment within its validity
  dates and the current student role, or the instructor role with an assignment
  to an active enrollment in that program.
- Suspended, revoked, expired and not-yet-started enrollments confer no program
  access. A distinct active enrollment in the same program can still authorize
  an instructor's access; it never authorizes another student's records.
- Instructors read profiles only through their current active assignments;
  they cannot edit those profiles, enrollments or assignments.
- Administrators manage programs, profiles, enrollment states and assignments.
  Administrative access is an explicit management exception to student access.
- No authenticated user (even an admin) can directly write roles. Later role
  management requires a separately authorized, server-validated privileged action.
- Helpers bind to `auth.uid()`, fix `search_path`, revoke PUBLIC execution and
  avoid recursive RLS queries. Service-role credentials bypass RLS and must
  never reach browsers or ordinary reads.

Future content tables and protected storage must apply equivalent enrollment
checks. These policies do not automatically protect future tables, downloaded
files or previously cached responses. The future app must clear private caches
on logout and revalidate access; revocation cannot recall already downloaded data.

## First administrator — future privileged procedure, not executed

1. In the approved authentication phase, establish Fernando's own individual
   account through the secure provider; confirm his email and identity. Never
   promote the first signup automatically or identify the owner from editable
   profile fields. No default account/password is created here.
2. Using the trusted database operator connection (not a public app endpoint),
   obtain and independently verify the exact auth user UUID. Do not expose a
   service key or grant role writes to authenticated users.
3. In one transaction, lock `academy_user_roles` exclusively, check that no admin
   exists, verify that the exact UUID exists in `auth.users` with confirmed email,
   then insert that UUID with role `admin`. Abort if any check fails. Do not use
   a broad email lookup, `LIMIT 1`, or an unreviewed identifier.
4. Read back the exact role row, record the operator action securely and confirm
   access using that user's own authenticated session in the later phase.

Illustrative operator-only SQL (placeholder deliberately cannot run as a UUID):

```sql
BEGIN;
LOCK TABLE public.academy_user_roles IN EXCLUSIVE MODE;
DO $$
DECLARE
  verified_owner uuid := 'REPLACE_WITH_INDEPENDENTLY_VERIFIED_UUID';
BEGIN
  IF EXISTS (SELECT 1 FROM public.academy_user_roles WHERE role = 'admin') THEN
    RAISE EXCEPTION 'An administrator already exists; bootstrap aborted';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM auth.users
    WHERE id = verified_owner AND email_confirmed_at IS NOT NULL) THEN
    RAISE EXCEPTION 'Verified confirmed account required';
  END IF;
  INSERT INTO public.academy_user_roles (user_id, role)
    VALUES (verified_owner, 'admin');
END;
$$;
COMMIT;
```

## Validation boundary

`tests/test_draft_contract.py` provides five static checks, not RLS proof.
`tests/test_local_permissions.py` applies the actual migration in temporary
PostgreSQL and runs 15 behavioral tests using non-owner `authenticated`/`anon`
roles. Five fictional user rows emulate student, instructor and admin identities.
Every authenticated test sets identity only in the trusted local harness;
this is NOT a JWT verification or real auth-provider implementation.

Run without installing dependencies:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s database/academy/tests -v
```

The runner requires existing PostgreSQL tools, Linux setpriv and UID/GID 1000.
It removes PG environment variables, explicitly targets its own Unix socket,
disables TCP listening and destroys the temporary cluster in class cleanup.
Local trust authentication is solely for these fictional test rows, never a
configuration to use for the actual academy. No hosted database is contacted.

Result: 20 tests passed (5 static + 15 real database behavioral tests), including
student isolation, own-profile editing, instructor assignment isolation,
suspended/revoked/expired access denial, future/disabled program denial, no
enrollment access, role insert/update/delete rejection for all five users,
anonymous denial, enrollment reactivation rejection for students, instructor
self-assignment rejection and immediate effects of admin state changes and
assignment removal. Unauthorized SELECT/UPDATE can legitimately return zero
rows under RLS rather than an exception; rejected role writes and anonymous
reads return permission errors, while unauthorized assignment INSERT returns
a row-level-security error.

Initial harness startup failed because runuser's PAM environment was unavailable;
using existing setpriv for the unprivileged process resolved it without installs.
No migration correction was required by the executed scenarios.

Pending: end-to-end verified authentication/JWTs, hosted grants/policies,
storage protection, role-removal behavior, relationship constraint edge cases,
bootstrap administrator execution, and concurrency/cache revocation handling.
No approval for phase 02-B or hosted activation is implied by these tests.