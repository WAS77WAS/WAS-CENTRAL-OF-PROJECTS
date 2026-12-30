# Security and Shield integration

Report vulnerabilities privately to the maintainer. Never put credentials, user logs or exploit details in a public issue. Rotate exposed secrets immediately and invalidate active sessions.

The public client has no credentials. Server authorization compares the authenticated numeric ID with the server allowlist on every privileged endpoint. OAuth uses state, PKCE and a dedicated application with no requested scopes. Only a session digest is persisted. Cookies require HTTPS, HttpOnly and SameSite. Writes require JSON and the configured origin. No user uploads are accepted. See [GitHub OAuth flow](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps).

Before enabling accounts, restrict the Worker route and origins, configure request quotas and redacted errors, back up D1 with limited operator access and test restoring into an isolated database. Revoke sessions after recovery. Keep snapshots encrypted and separate from the public repository.

Shield integration points are the session authorization check, release approval, trusted digest checks and host snapshot/restore callbacks. No Shield runtime or monitoring is active. Never turn off system protections. Do not run downloaded software automatically. Review the public asset source and verify an independent signed statement before enabling unattended updates.
