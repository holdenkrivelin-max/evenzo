# Evenzo — the neighborhood trading floor

Trade — never sell. Next.js app; floor state persists to Supabase Postgres (`DATABASE_URL`), photos in Postgres too.

- Digital ID Tag: live in-app selfie + a device passkey (WebAuthn). Unverified people can browse; listing, offering and
  accepting need a verified Tag, and accepting re-checks the passkey.
- Digital Product Tag: every listing needs a fresh in-app camera photo (no gallery picker; server only accepts photos with a
  live capture nonce). At the swap each giver takes a fresh handoff photo, it is compared with the listing photo, and the
  receiver confirms before the trade completes.
- Beck & Becka read the live floor directly (no generated numbers); empty floor = honest "no read yet".

Run: `npm ci && npm run build && npm start` (without `DATABASE_URL` the floor is in-memory).
