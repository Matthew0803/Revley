# Suggested Enhancement: Token-Based Authentication for the Customer Portal

## Problem

The current portal has no authentication. Any caller who knows (or guesses) a customer's UUID can call `GET /customers/:id/subscriptions` and read their billing data. The `loginCustomer` function only does an email look-up — it returns the customer object directly, with no token or session that subsequent requests must present.

## Proposed Solution

Add a lightweight JWT-based authentication flow:

1. **POST /auth/login** — accepts `{ email }`, verifies the customer exists, and returns a short-lived signed JWT containing `{ sub: customer_id }`.
2. **Frontend** stores the JWT in an `httpOnly` cookie (set via a Next.js API route to keep it out of JavaScript), or in memory if cookies are not viable.
3. **Auth guard on protected routes** — `GET /customers/:id` and `GET /customers/:id/subscriptions` verify the JWT and reject requests where the token's `sub` does not match the `:id` parameter. This prevents horizontal privilege escalation (customer A reading customer B's data).

## Why This Matters

- **Data confidentiality:** Subscription history and pricing are sensitive. Without auth, the billing overview is effectively public to anyone who can discover a UUID.
- **Foundation for future features:** Any subsequent capability — updating payment methods, downloading invoices, managing seats — requires knowing *who* is making the request. Building auth now avoids retrofitting it later under time pressure.
- **Minimal friction:** Email-only login (magic link or OTP) fits the existing UX pattern and avoids asking users to create passwords.

## Engineering Notes

- NestJS has first-class support for JWT via `@nestjs/jwt` and `@nestjs/passport`. A guard that validates bearer tokens and injects the authenticated customer ID into the request context is roughly 30–40 lines of code.
- The existing `loginCustomer` signature (`email → Customer`) can be preserved in the frontend; the implementation simply swaps the returned object for `{ customer, token }` and stores the token before redirecting.
- The `GET /customers?email=` endpoint used for login can be made internal-only (no auth guard) or replaced entirely by the new `POST /auth/login` endpoint to reduce the public API surface.
