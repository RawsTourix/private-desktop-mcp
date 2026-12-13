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
