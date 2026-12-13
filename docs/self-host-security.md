# Self-host security hardening (phase 1)

Base: b0aece7af6c8d76c2dbe52c7a64d3bbb2ac70e7a. This fork is not yet approved for production.

- Configure your own HTTPS relay and explicit Worker host allowlists. No automatic upstream endpoint is used. Use `PCC_OWNER_URL` only for an independently verified separate owner origin. Local HTTP is permitted for loopback development only.
- Re-pair devices after upgrade: old tokens are not reused without an exact matching origin. Revoke old credentials separately.
- Set `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD`, and limit Access to the owner. Unverified JWT mode is removed; trusted runtime Access identity is still supported.
- Automatic plugin endpoint manifests are empty until configured. Example URLs use reserved .invalid names. Upstream npm publication is disabled in this fork.
- No installation or network testing was performed against the user's machine.

## Remaining release blockers

OS-enforced shell isolation, local approval for dangerous calls, Windows DPAPI/ACL protection, audit of every dependency and install hook, independently verified native binaries, minimal network egress, exhaustive read-only/allow-dir and E2EE validation, Windows VM integration, and actual ChatGPT Plus connector integration. Do not interpret directory restrictions as a shell sandbox. Do not deploy to a primary PC before these are resolved.
