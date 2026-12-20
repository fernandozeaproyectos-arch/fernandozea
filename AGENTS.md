<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep desktop and mobile header navigation driven by the same item list, using existing dropdown controls and collapsed mobile groups, so all destinations remain available without crowding the header.
- Use scoped semantic token overrides for tonal content bands and shared semantic tokens for contact controls, so existing components retain their behavior and theme contrast.
- Keep the featured-offer homepage screen mockups driven by their existing media list and supplied logo assets, so they never imply fabricated news or actual site captures.
- Enhance page motion through the shared PageShell hook and opt-in CSS attributes; keep initial HTML visible, observe reveals once, and respect reduced motion without adding animation dependencies.
- Keep public trajectory metrics in a shared browser-safe data module and animate only opted-in counters through the PageShell hook; preserve final server-rendered values and accessible labels to avoid divergent figures or motion-dependent content.
- Keep the public academy in its own route using the existing PageShell and contact controls; reserve private student features for separately authorized phases to isolate changes from the existing site.
- Keep unapproved academy SQL in database/academy/drafts outside hosted migration discovery; use identity-bound RLS helpers and privileged-only role writes so local preparation cannot deploy or grant access implicitly.
- Test academy RLS with the actual draft in disposable PostgreSQL via explicit Unix sockets and non-owner roles; discard PG environment defaults and remove the cluster afterward to prevent hosted access or persistent test accounts.
- Keep official course preparation in academy-local outside src/public and unimported by application routes; pass authorized data into the shared reader only after real server-side authorization, so hidden pages cannot leak course bodies through public bundles.
- Keep offline campus access contracts in academy-local with no default provider or demo sessions; reuse identity-bound academy SQL before private reads, so local preparation cannot imply authenticated access or expose content.
- Keep account authentication on the public /auth surface with one root session subscriber; read private profiles through authenticated server functions and keep course authorization separate from account sign-in.
- Hosted campus migrations reuse existing profiles and protected roles, adding only program/enrollment/assignment schema; keep course files in private storage with direct browser reads denied and serve them after identity-bound authorization.
- Validate campus login with only public auth configuration; require private storage and program configuration only for course reads, so unfinished course setup cannot block account authentication.
- Reuse account authentication for campus browser sign-in and send its bearer on private reads; verify identity and enrollment server-side rather than relying on third-party preview cookies.
- Serve private manuals as individually authorized raster pages using byte ranges into private archives; never serve original PDFs, archives, manifests or signed storage URLs to browser clients. Recheck identity, roles and access on every page request.
- Reserve each Coach Interactivo analysis in SQL before calling the model and release it on any failure; send audio only after per-analysis consent and persist only the computed report, never audio or transcripts.
- Issue certificates only through admin RPCs with name/modality snapshots; public verification answers exact folios only, so certificates cannot be listed.
