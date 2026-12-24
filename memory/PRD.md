# ForeverBegins — Digital Wedding Invitation Platform (PRD)

## Original Problem Statement
Build a Digital Wedding Invitation Website SaaS where customers create & host personalized wedding websites with 13 sections (Hero+countdown, Our Story, Gallery, Events, Venue+Maps, RSVP, Family, Schedule, Dress Code, Accommodation, Gifts/UPI, Music, Admin Dashboard). Razorpay ₹1499 payment required BEFORE the unique shareable link is generated.

## User Choices
- Auth: Email/Password (JWT) + Google login (Emergent OAuth)
- Payment: pay ₹4199 once → publish + get unique link (Razorpay TEST mode)
- Uploads: object storage requested; Emergent storage key unavailable in env → implemented via MongoDB GridFS (served at /api/files/{id})

## Architecture
- Backend: FastAPI + MongoDB (motor) + GridFS. JWT + Emergent session auth unified in one resolver. Razorpay server-side order + HMAC signature verification.
- Frontend: React + Tailwind + shadcn/ui + framer-motion. Routes: `/` (landing), `/auth`, `/dashboard` (builder, protected), `/w/:slug` (public site).
- Design: "Editorial Romance / Quiet Luxury" — Cormorant Garamond + Outfit + Italiana, rose/cream palette.

## Implemented (2026-06-14)
- Auth: register/login/me/logout (email+password, bcrypt, JWT 7d) + Google OAuth session flow. Seeded owner admin@ForeverBegins.com / [password removed].
- Wedding content CRUD (one site per user, all 13 sections) with section-wise save.
- File uploads via GridFS (images, UPI QR, music, hero bg/video).
- Razorpay: create-order (₹1499/149900 paise, verified live in test mode), verify signature → sets is_paid + is_published + unique slug. Public link gated until paid.
- Public wedding site: hero+live countdown, story timeline (arch frames), gallery+lightbox, events, schedule, venue+Google Maps embed+Open-in-Maps, family, dress code, accommodation, gifts (UPI QR + registry), floating music player, RSVP form.
- Admin dashboard: stats (visitors, total RSVPs, confirmed guests), payment/publish banner, copy link, content builder, RSVP table.
- Backend tested 19/19 pass; frontend flows verified.

## Backlog / Next
- P1: Theme/template chooser for couples; multiple weddings per account.
- P1: Email/SMS notification to owner on new RSVP (Resend/Twilio).
- P2: Razorpay webhook for reconciliation; production keys.
- P2: Custom domain mapping; downloadable RSVP CSV export.
- P2: Migrate uploads to Emergent object storage once key is provisioned.
