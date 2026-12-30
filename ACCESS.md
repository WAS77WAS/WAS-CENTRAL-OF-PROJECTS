# WAS · Unified access

WAS is served from https://was77was.github.io/WAS-CENTRAL-OF-PROJECTS/ with a relative manifest scope and the original application ID. Names and launch icons are display metadata. The existing local storage prefix and immutable project IDs are retained.

| Public page | Function | Launch behavior |
|---|---|---|
| [Nawa](https://was77was.github.io/WAS-CENTRAL-OF-PROJECTS/nawa/) | Smart Learning Platform | Opens the existing New WAS Study URL without moving progress |
| [Echo](https://was77was.github.io/WAS-CENTRAL-OF-PROJECTS/echo/) | AI Video Editor | Information only |
| [Lingua](https://was77was.github.io/WAS-CENTRAL-OF-PROJECTS/lingua/) | AI Game Translator | Opens public beta downloads |
| [Eclipse](https://was77was.github.io/WAS-CENTRAL-OF-PROJECTS/eclipse/) | Entertainment Hub | Proposed |
| [Aegis](https://was77was.github.io/WAS-CENTRAL-OF-PROJECTS/aegis/) | Security & Protection | Planned |
| [GameZone](https://was77was.github.io/WAS-CENTRAL-OF-PROJECTS/gamezone/) | Gaming & Hardware Hub | Opens ?gaming on the original origin |
| [Pulse](https://was77was.github.io/WAS-CENTRAL-OF-PROJECTS/pulse/) | Universal Update System | Version comparison with the public v1 feed |

No native protocol handler has been verified. WAS never probes local programs or executes files. Pulse reports feed connectivity. Other statuses are curated, not uptime monitoring. No new native client has been connected.

## Free alias and future domains

Generate release/pages with node tools/pages-alias.mjs. Upload only that directory or its three-file ZIP via [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/). Request the project name was77was. Verify the actual assigned HTTPS hostname before advertising it. No account has been linked. DNS absence alone cannot establish availability.

The [temporary redirects](https://developers.cloudflare.com/pages/configuration/redirects/) keep storage, the installed app and Nawa on their current origins. Add a future [custom domain](https://developers.cloudflare.com/pages/configuration/custom-domains/) to the alias project only after authorization and TLS validation. Changing the canonical origin requires user-approved export, verified import, rollback testing and explicit cutover. Never forward sign-in callbacks through an alias.

## WAS Account

The optional Worker is currently hub-only. Shared login is a future integration. Use an isolated HTTPS identity provider with authorization code + PKCE, registered per-project callback URLs, audience-restricted short-lived tokens and explicit consent per data category. Never share session cookies, passphrases or localStorage across apps. Do not enable the Worker on the shared GitHub Pages origin. The existing guest path remains independent of authentication. No private log, Nawa achievement, recording or study record belongs in the preference sync API.
