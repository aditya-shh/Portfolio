# Security Summary

This application was reviewed and hardened across backend request boundaries, session management, database visitor tracking, and frontend state handling:

- **Outbound Asset Proxy & Redirect Hardening**: Public PDF and certificate streaming routes (`GET /api/public/pdf-proxy`, `GET /api/resume/download`, `GET /api/resume/view`, `GET /api/public/certificates/:id/view`) now validate target URLs strictly with HTTPS-only checks, block private/loopback/link-local/metadata IP ranges with DNS-lookup IP inspection, restrict hostnames to an explicit Cloudinary asset allowlist (`res.cloudinary.com`), disable automatic HTTP redirects, enforce response size caps (15 MB) and timeouts (10 s), and verify `%PDF-` magic bytes before streaming.
- **Session & Credential Hygiene**: Admin authentication tokens are no longer written to browser `localStorage` or `sessionStorage`; sessions rely on `HttpOnly` cookies paired with an in-memory request token. Changing an owner password invalidates all other active sessions, an ephemeral cryptographic secret prevents empty-key signing if `SESSION_SECRET` is omitted in development, and database bootstrap only seeds the default owner account when `admin_users` is completely empty (`ON CONFLICT DO NOTHING`) so updated owner credentials persist across restarts.
- **Atomic Database Visitor Tracking**: Visitor numbering executes inside a PostgreSQL transaction (`BEGIN`/`COMMIT` row lock) on `site_visitors` and records each session's assigned number in `visitor_sessions.visitor_number` without hardcoded `200` or `245` fallbacks. Repeated refreshes or React re-renders reuse the assigned session count without incrementing twice.
- **Rate Limiting & HTTP Security Headers**: Shared response headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-DNS-Prefetch-Control`, conditional `Strict-Transport-Security`) and IP rate limiters protect `/api/contact`, `/api/visitors`, `/api/github`, `/api/public/pdf-proxy`, and `/api/auth/*`. Private CMS routes carry `<meta name="robots" content="noindex, nofollow">` and are disallowed in `/robots.txt`.

## PoC Verification

All checks below ran live against the restarted local application (`http://localhost:3000`) connected to Neon PostgreSQL:

1. **SSRF & Unallowlisted Proxy Rejection**
   - `GET /api/public/pdf-proxy?url=http%3A%2F%2F169.254.169.254%2Flatest%2Fmeta-data%2F` -> **HTTP 400** (`Invalid or missing HTTPS PDF URL parameter.`)
   - `GET /api/public/pdf-proxy?url=http%3A%2F%2F127.0.0.1%3A3000%2Fapi%2Fhealth` -> **HTTP 400** (`Invalid or missing HTTPS PDF URL parameter.`)
   - `GET /api/public/pdf-proxy?url=https%3A%2F%2Fevil.example.com%2Ffile.pdf` -> **HTTP 403** (`Remote host is not on the trusted asset allowlist.`)

2. **Owner CMS Authentication Enforcement**
   - Unauthenticated `GET /api/admin/overview` -> **HTTP 401** (`{"error":"Authentication required. Please sign in as portfolio owner."}`)

3. **Atomic Visitor Counter & Deduplication**
   - `GET /api/visitors` -> **HTTP 200** (`{ configured: true, count: 67, assignedNumber: null }`)
   - `POST /api/visitors` (fresh session ID) -> **HTTP 200** (`{ configured: true, count: 68, assignedNumber: 68, incremented: true }`)
   - `POST /api/visitors` (replayed same session ID) -> **HTTP 200** (`{ configured: true, count: 68, assignedNumber: 68, incremented: false }`)
   - Synthetic test session was cleaned up and `site_visitors` restored to `67`.

4. **Contact Input Validation, Audio Asset & Security Headers**
   - Malformed `POST /api/contact` -> **HTTP 400** (`{"error":"Name must be between 2 and 100 characters."}`)
   - `GET /audio/ambient-walk.wav` -> **HTTP 200** (`Content-Type: audio/wav`, `705644` bytes)
   - `GET /api/health` -> **HTTP 200** with `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
