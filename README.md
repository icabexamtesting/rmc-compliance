# Auditor PAD V17.03 — Individual Account Web Edition

GitHub Pages-ready version of Auditor PAD V17.02. The same 15 original Word templates and firm configuration are built in (encrypted). No template upload, installation, backend, database, CDN, or build command is required.

## Deploy

1. Extract `Auditor_PAD_V17_03_GitHub_Pages_FIXED.zip` once.
2. Upload all extracted website files and folders to the root of the repository's `main` branch, keeping `vendor/` intact. Replace earlier versions of the files, including `templates.enc.js` and `unlock.js`. Include the new `accounts.enc.js`. Remove obsolete files. Never upload the separate private credentials file, original template pack, client profiles or generated documents.
3. Open **Settings → Pages → Deploy from a branch → main → /(root) → Save**. Open the HTTPS address GitHub provides.
4. Sign in with an assigned username and password. The encrypted template pack automatically loads; no separate upload is needed.
5. Export a profile before logging out if you need to keep your work. Refreshing requires sign-in again.

For local testing, serve this folder with `python -m http.server 8000` and open `http://localhost:8000/`. A modern browser with Web Crypto is required.

## Accounts

- Administrator username: `admin`.
- User accounts: `Himel`, `zihad`, `Shohel`, `Shampti`, `Orko`, `efa`, `Mehedi`, `Tulon`, `Sajib`.
- All ten accounts have distinct, randomly generated passwords in `Auditor_PAD_V17_03_Accounts_FIXED_PRIVATE.txt`, supplied separately. Usernames are case-insensitive; passwords are case-sensitive. Distribute only each person's own password and keep the credentials file in a password manager or secure storage. Do not publish it.
- The signed-in username and role appear in the header. The admin login also shows a read-only account directory, while regular users can use all three document tabs. Existing auditor management remains available to all users, as before.

## How protection works and its limitations

The website contains one AES-256-GCM encrypted template archive, with a fresh random 256-bit content key. Each account has its own salt and nonce and its own password-derived key (PBKDF2-HMAC-SHA256, 600,000 iterations), which encrypts the content key. The username and role are authenticated with each wrapped key. The old V17.02 password no longer unlocks this release. No plaintext password or raw content key is included in the public website. No password or client records are deliberately persisted by the application or transmitted to a backend.

**This is client-side encrypted access, not server-side authentication.** GitHub Pages serves the public code, username/role identifiers and encrypted data. An attacker can copy the ciphertext and attempt password guessing offline. Anyone who legitimately unlocks the common templates can copy them. The administrator role is a UI distinction, not a server-enforced security boundary. There is no central user management, live password reset, account revocation, audit log, MFA, or shared database. Password or account changes require rebuilding and redeploying the encrypted configuration. Old published bundles (including Git history) may remain usable with old credentials. Removing a file from the current branch does not remove its history. Repository write access can compromise future users; restrict it and review updates. GitHub may log visits.

Keep strong passwords, the original pack, client profiles and generated documents private. Profile XML and Word exports are not encrypted by the app. Logout clears the workspace state and reloads, but cannot erase downloaded files or browser/OS forensic traces. For a confidential production multi-user audit portal with real admin controls, use firm-approved private hosting with server-side authentication and authorization, and a security review. Review firm policy and applicable GitHub terms before publishing.

## Existing features

Our Compliance → Party PAD → Bank Balance Confirmation; same 15 templates; searchable 57-bank list; shared multiple-account table; currency dropdown; automatic amount formatting/words; date dropdowns and linked dates; partner/auditor selection; default Party selections 02/10/11/12/13/15 checked, 16 unchecked; local XML profile import/export; responsive layout; editable Word downloads. Auditor removal remains session-local. No cloud database, shared profiles or automatic backups.

## Rollback from V17.04 / validation of fixed package

Replace every website file in the actual Pages publishing branch/folder with this package. Restore accounts.enc.js and remove obsolete config.js (and any V17.04-only assets). Never publish the private password list. Wait for the Pages deployment to succeed, then reload using Ctrl+F5 or an incognito window. The sign-in screen should show V17.03. No login API or Cloudflare setup is required.

The administrator password was rotated because it was exposed in a screenshot; the nine user passwords were preserved. A new content key, fresh salts and nonces were generated. All ten credentials were verified against the new encrypted archive; the old admin password was rejected by the new archive. The decrypted archive was byte-identical to the previous V17.03 archive, and its ZIP integrity was verified. No live deployment or browser UI test was performed for this fix. Previously published versions, cached copies and Git history may still be decryptable using old credentials; rotation does not undo past exposure. Review prior published assets and history and do not reuse the exposed password.
