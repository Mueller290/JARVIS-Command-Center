# JARVIS YouTube integration

## Goal

Add owner-controlled YouTube management to JARVIS Command Center. The first supported workflow is preparing and reviewing channel branding changes for Starlight Little Learners. Later workflows may include playlist management and video uploads.

## Non-negotiable safety model

- Connect only the owner's Google account through Google's OAuth 2.0 authorization-code flow. Never request or store the Google password.
- Store OAuth client secrets and refresh tokens server-side only. Encrypt refresh tokens at rest; never return tokens to the browser, log them, or commit them.
- Use a server-side allowlist tied to the authenticated JARVIS owner. A connected Google identity must be verified and associated with that owner.
- Treat every external mutation as a proposed action. Show the exact channel, asset or metadata diff, visibility, and consequences in the JARVIS Approval Center.
- Require a fresh, unexpired, single-use approval scoped to the exact action and payload. Re-check it server-side immediately before the YouTube API call, then record the result in an audit log.
- No automatic publishing, scheduling, deletion, comment moderation, or channel changes. Never execute on the basis of a generic or stale approval.
- Default video uploads to private. Publishing or scheduling requires a separate explicit approval.
- Provide disconnect/revoke controls and clear status for connected Google account, granted scopes, and token health.

## Google / YouTube API design

Use Google's OAuth 2.0 web-server authorization-code flow with state and PKCE where supported. Request offline access only when needed for background-ready workflows, and keep refresh tokens server-side.

YouTube Data API v3 methods:
- `channels.list?mine=true&part=id,snippet,brandingSettings,status` to identify and display the connected channel.
- `channelBanners.insert` to upload the approved banner image (JPEG/PNG, 16:9, at least 2048x1152, recommended 2560x1440, maximum 6 MiB).
- `channels.update` for approved writable channel metadata. Read existing writable values first and send a complete safe replacement for the selected part because the API overwrites mutable properties in that part.
- `videos.insert` for future approved video uploads; private by default.
- Playlist operations can be added after the first branding workflow is verified.

Use the least privilege scopes that support the enabled feature. Read-only channel inspection can use `youtube.readonly`; banner/video uploads require `youtube.upload`; channel metadata updates require `youtube` or `youtube.force-ssl`. Explain the requested permissions on the connect screen before redirecting to Google.

## Proposed server-only configuration

- `GOOGLE_YOUTUBE_CLIENT_ID`
- `GOOGLE_YOUTUBE_CLIENT_SECRET`
- `GOOGLE_YOUTUBE_REDIRECT_URI`
- `YOUTUBE_TOKEN_ENCRYPTION_KEY` (or an equivalent managed encryption mechanism)

Do not use `NEXT_PUBLIC_` for any of these. Add only placeholder names to environment examples; never commit secret values.

## First delivery milestone

1. Google connect / disconnect and OAuth callback.
2. Server-side token storage and owner/channel verification.
3. Read-only channel connection status and channel identity.
4. Draft branding changes in the Approval Center.
5. Approved banner upload and approved channel description update.
6. Audit log and tests for missing, expired, reused, wrong-owner, and mismatched-payload approvals.

## External setup still required

The owner must create or select a Google Cloud project, enable YouTube Data API v3, configure the OAuth consent screen, and create a Web application OAuth client. Add the exact deployed JARVIS callback URL as an authorized redirect URI. Google may require OAuth app verification for broader use or sensitive scopes. The actual callback URL depends on the final JARVIS deployment domain.

## Current project constraints

- Existing JARVIS uses Next.js 15, TypeScript, and Supabase Auth.
- The owner account is restricted by the existing server-side email allowlist.
- Keep this work on a feature branch and do not merge or deploy without the owner's review.
- Do not change Supabase schema or production settings until the implementation and migration are reviewed.
