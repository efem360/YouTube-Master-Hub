# Opera Add-ons — guarded, owner-assisted release / Opera mağazası

## Current status (31 December 2026)

Existing developer package: **311788**, [official dashboard](https://addons.opera.com/developer/package/311788/). Version **0.1.2 was submitted and is in moderation** at the recorded checkpoint. This does not establish a public listing, acceptance, or approval. Do not create a duplicate listing, upload another 0.1.2, replace a pending draft, cancel moderation, or claim a public link before independent approval.

## What the workflow actually automates

The normal store package job creates **`opera-candidate.zip`**, the byte-identical verified Chromium archive, with SHA-256 and `OPERA-CANDIDATE.json`. The manifest at the archive root, exact source, license/notices, native Chrome/Firefox builds, and clean-source rebuild remain under the existing gates. Opera's Chromium architecture does not prove compatibility or policy acceptance; the candidate is explicitly **not a submission**. PRs and manual runs only prepare candidates, without Opera credentials, requests or store writes.

A separate `opera-assisted-handoff` job can produce a short-lived artifact with `opera.zip`, `SHA256SUMS` and `HANDOFF.json`, only on a future first-attempt approved stable GitHub release. It never uploads or submits the archive to Opera. The existing common store gate still requires a strictly newer stable version than 0.1.2, at least ten same-base development increments, exact tested main/native CI, all required live acceptance, exact owner SHA/tag approval and no previous delivery attempt. The Opera job additionally requires a protected tag, a new protected environment and a fresh human review of the existing product.

### Safe setup for a future real stable release

1. Wait for independent approval of the existing 0.1.2 and actual public version; no current new upload. A rejected or pending listing is a blocker.
2. Test the exact candidate in an authorized disposable Opera installation using the official [Load Unpacked Extension procedure](https://help.opera.com/en/extensions/testing/). Verify actual install/update, toolbars, settings and regression/live acceptance, policy, permissions and license against [publishing guidelines](https://help.opera.com/en/extensions/publishing-guidelines/) and [acceptance criteria](https://help.opera.com/en/extensions/acceptance-criteria/). Any Opera-specific correction needs a separately reviewed product patch and exact new build. Do not claim Chromium or Edge evidence establishes Opera acceptance.
3. Review this infrastructure and create protected GitHub environment `opera-store` with required owner reviewers and protected stable tag restrictions; disable administrative bypass where supported. No session cookie or vendor credential is needed. Set the existing exact release approval variables `STORE_APPROVED_TAG`, `STORE_APPROVED_SHA` and `STORE_RELEASE_CONFIRMATION=live-chrome-firefox-perf-security-verified` in that environment. Set repository `OPERA_HANDOFF_ENABLED=true` only for the separately authorized future handoff; it is not a store enable flag.
4. Immediately before approving the job, review the existing package in the official dashboard. Confirm first listing approved/public, no pending/in-review/dirty draft, current published numeric version lower than this candidate, actual native Opera acceptance and policy review. Set `OPERA_APPROVED_STATE` as environment JSON:

```json
{
  "packageId": "311788",
  "releaseTag": "<exact-reviewed-future-stable-tag>",
  "releaseSha": "<exact-reviewed-commit>",
  "currentVersion": "<verified-current-public-version>",
  "listingStatus": "approved-public",
  "draftStatus": "none",
  "nativeOperaAcceptance": "passed",
  "policyReview": "passed",
  "evidenceReference": "<reviewable-test-record>",
  "verifiedAt": "<actual-UTC-ISO-timestamp>"
}
```

These are placeholders, not current claims. Exact tag/SHA, source zip parity, numeric increase, first attempt, protected ref and a maximum 30-minute approval age are required. The script validates the attestation; it does not query Opera or prove the recorded approval and browser test evidence beyond the supplied attestation.

5. After a successful handoff, download the artifact `opera-assisted-handoff-<SHA>` and run `sha256sum -c SHA256SUMS` in the extracted artifact directory. Recheck dashboard state and exact ID/version/hash. Only with the owner's separate publication authorization use the normal signed-in [existing product dashboard](https://addons.opera.com/developer/package/311788/) to upload the archive as an update and follow the official review process. Keep existing package, translations, license and metadata; no new listing, stale draft replacement or retry after an ambiguous result. Record submission and public approval independently, and clear the exact approvals / disable the handoff flag. No user-facing publication is established by workflow success.

## Why an automated vendor account request is not enabled

Opera's official extension documentation describes developer-dashboard submission and moderation. No documented, scoped public publishing/authentication API was found. The pinned community package [publish-browser-extension v6.2.0](https://github.com/aklinker1/publish-browser-extension/tree/v6.2.0) describes an Opera dry run. Review of its actual [Opera store implementation](https://github.com/aklinker1/publish-browser-extension/blob/v6.2.0/src/stores/opera-addons-store.ts), [API source](https://github.com/aklinker1/publish-browser-extension/blob/v6.2.0/src/apis/opera-api.ts) and [HTTP client](https://github.com/aklinker1/publish-browser-extension/blob/v6.2.0/src/utils/http-client.ts) found:

- Dry run stops after reading package and previous-version details, before update mutations.
- Authentication depends on a browser login session cookie rather than a scoped developer credential. It uses undocumented endpoints inferred from the website, not an Opera-supported public contract.
- Its HTTP client uses standard redirect handling and includes server response text in errors; the task logs errors. Live upload code also retries a mutation. This conflicts with the required fail-closed/no private logging/no repeat-write policy.

Consequently the community package is neither installed nor invoked. Its full publisher is not integrated. An independent, small read-only compatibility probe is staged as reviewed source, not an official API. It uses no third-party binary and will not run unless both the owner separately approves the exact probe and Opera authorizes use of the first-party endpoint. No session extraction, browser-token copy, credential transfer, private endpoint call, or store write has occurred. If the provider does not confirm authorization, leave the probe disabled and use the official dashboard.

## Optional read-only access probe — disabled until separately authorized

The exact community source identifies a package-details GET on the first-party `addons.opera.com` origin. The optional adapter makes exactly one GET for existing package 311788. It never asks for CSRF or alternate hosts, never follows redirects or retries, bounds the private response and verifies only the exact numeric package ID, editable and extension flags. It prints only a boolean and numeric HTTP code; a 200 response alone is not sufficient. Access proof does not show listing approval, safe write access, current moderation state or publication.

This endpoint is undocumented by Opera. Before enabling, independently obtain confirmation that Opera permits this use of the endpoint and that the owner explicitly authorizes a separate short-lived read-only credential check. If confirmation or safe credential provisioning is absent, **do not enable it**. Do not extract or copy a session from a browser on the owner's behalf or share credentials in chats, commands or repository secrets. Only if Opera permits it and the owner explicitly approves may the owner personally provide an appropriate short-lived credential using an environment secret in a distinct protected `opera-probe` environment (required reviewers, no administrative bypass, protected main only). Never use a general repository secret. Set `OPERA_PROBE_APPROVED_SHA` to exact independently reviewed current main, `OPERA_PROBE_SERVICE_AUTHORIZATION=owner-and-opera-authorized-read-only` only when actually confirmed, and `OPERA_PROBE_ENABLED=true` only for this specifically approved check. Dispatch on protected main with `verify_opera_access` checked; default false. A denied, malformed or expired result stops without retry. Remove the environment secret and authorization variables and revoke the dedicated credential immediately after the single attempt. This code contains no mutation command or publish path. No actual probe was performed in development.

## Türkçe

Bu çalışma Opera mağazası için üçüncü, bağımsız bir kanal hazırlar: test edilecek ZIP, SHA-256, gerçek sürüm kapısı ve yalnız kullanıcının mevcut resmi panelinden yapabileceği doğrulanmış teslim. **0.1.2 halen inceleme kaydıdır; yeni yükleme yok.** GitHub Actions başarılı olsa bile Opera tarafından yayınlanmış anlamına gelmez. Topluluk aracının dry-run seçeneği iki okuma isteğinden sonra durur, ancak tarayıcı giriş oturumuna/özel API'ye dayanır ve hata gövdesini kayda alabilir. Bu nedenle üçüncü taraf aracın kendisi çalıştırılmaz; yalnız ayrı korumalı, varsayılan kapalı, tek GET doğrulama kodu hazırlanmıştır. Opera'nın ve sahibinin ayrı açık izinleri doğrulanmadan, ayrıca güvenli kısa ömürlü kimlik bilgisi sağlanmadan çalıştırılmaz. Sağlanamazsa resmi panel teslimi kullanılır. Hiçbir oturum kopyalanmadı, gerçek istek veya mağaza yüklemesi yapılmadı.
