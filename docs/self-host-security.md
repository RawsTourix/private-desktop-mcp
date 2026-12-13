# Self-host security hardening (phase 1)

Base: b0aece7af6c8d76c2dbe52c7a64d3bbb2ac70e7a. This fork is not yet approved for production.

- Configure your own HTTPS relay and explicit Worker host allowlists. No automatic upstream endpoint is used. Use `PCC_OWNER_URL` only for an independently verified separate owner origin. Local HTTP is permitted for loopback development only.
- Re-pair devices after upgrade: old tokens are not reused without an exact matching origin. Revoke old credentials separately.
- Set `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD`, and limit Access to the owner. Unverified JWT mode is removed; trusted runtime Access identity is still supported.
- Automatic plugin endpoint manifests are empty until configured. Example URLs use reserved .invalid names. Upstream npm publication is disabled in this fork.
- No installation or network testing was performed against the user's machine.

## Remaining release blockers

OS-enforced shell isolation, local approval for dangerous calls, Windows DPAPI/ACL protection, audit of every dependency and install hook, independently verified native binaries, minimal network egress, exhaustive read-only/allow-dir and E2EE validation, Windows VM integration, and actual ChatGPT Plus connector integration. Do not interpret directory restrictions as a shell sandbox. Do not deploy to a primary PC before these are resolved.

## Phase II: local policy

Default CLI mode is read-only. Use `--full-access` deliberately, and only in an isolated test environment. When using `--allow-dir`, arbitrary execution and third-party tools are denied rather than advertised as confined. The CLI applies strict read-only tool validation; SDK compatibility mode is not a secure deployment boundary. The loopback gateway rejects empty authentication configuration. OS-level containment and per-operation local approval remain release blockers.

## Phase III: supply chain

The first CI run failed before tests: es-abstract 1.24.2 had an inconsistent lock manifest. Restored its three discrepant dependency ranges from https://github.com/ljharb/es-abstract/blob/v1.24.2/package.json without changing tarball hashes or versions. The initial inventory contains 728 non-root npm package entries, 4 lifecycle hooks and 10 deprecated entries; all recorded tarballs have registry URLs and integrity fields. Rust lockfile lists only the local crate. These are metadata findings, not a full source or malware audit. Added lock validation, audit job, native opt-in hash pinning, private package namespace and no implicit Wrangler download. Known vulnerability results and complete install/runtime code review remain pending.

## Phase IV: secrets and interactive consent

Windows device credentials, E2EE private keys and mesh hub state use DPAPI CurrentUser, with no plaintext fallback on write. Legacy plaintext records must be revoked/rotated; an unreadable existing E2EE key is not silently overwritten. Non-Windows storage retains owner-only file permissions. DPAPI does not protect against code running as the same Windows user. Existing MCP client config secrets, process environment, local ACL and OS isolation are separate concerns.

The actual CLI supplies a local terminal approval callback to the shared bridge. Mutating, unknown, forwarded and batch calls, plus sensitive read tools, require one-time local confirmation of the request. Noninteractive sessions, concurrent prompts, oversized requests and timeouts deny rather than auto-approve. This does not authenticate the local terminal against other processes or create a shell sandbox. Unit tests cover mocked DPAPI and denied requests; real Windows DPAPI and interactive tests remain required.

CI 49121163862: audit lock passed, npm audit reported 22 findings (1 critical, 10 high, 11 moderate); npm ci failed on rope-sequence ^1.4.0. Added a separate registry-resolved lock candidate artifact job without executing package scripts or auto-committing dependency updates. Review the candidate before adoption. No vulnerability has been declared resolved by this change.
