---
title: Nightclub Ticketing
description: A distributed system where a club publishes events, sells tickets online, and checks guests in at the door by scanning a QR code.
order: 4
kind: university
stack: [Spring Boot, Astro.js, PostgreSQL, RabbitMQ, Vue, Stripe, Docker, Traefik]
role: Full-stack developer (2-person team)
type: University project · Parallel and Distributed Systems
repo: https://github.com/cecco25/nightclub-ticketing
---

## The brief

This was our project for the Parallel and Distributed Systems course. We had to build a
production-like system out of separate services that communicate through asynchronous messages, stay
consistent under concurrent access, and don't depend on where the others are running.

We picked a nightclub because a small app covers most of those requirements. The club publishes
events, people buy tickets online, and on the night someone at the door has to tell a valid ticket
from a screenshot that has already been used.

## What we built

- **Guests** browse upcoming events, sign up, and buy a ticket through Stripe Checkout (in test
  mode). Shortly after paying, a QR code for the ticket appears in their account.
- **Admins** manage events, ticket types, prices, and sale windows, follow purchases from a
  dashboard, and check guests in by scanning the QR code with their phone.

Once the Stripe key and JWT secret are set, `npm run docker:up` starts everything in Docker.

## How it fits together

```
Browser ──HTTPS──▶ Traefik ──/api──▶ Spring Boot ──▶ PostgreSQL
                      │                  │   ▲
                      └──/──▶ Astro      ▼   │
                                       RabbitMQ
Stripe ──webhook──▶ Spring Boot
```

When a guest clicks "Buy", the API creates a Stripe Checkout session and saves the purchase as
pending. After payment, Stripe calls our webhook. We verify its signature, confirm the purchase,
lower the stock, and publish a `purchase.confirmed` message to RabbitMQ. A consumer picks it up and
generates the QR code, so image generation never holds up the payment response.

The purchase is also confirmed when the guest returns from Stripe, after the API has checked with
Stripe that the payment went through. The webhook and the return page can arrive together, and Stripe
can deliver the same webhook twice, so confirming locks the purchase row and skips purchases that
are already completed.

If handling the QR code message keeps failing, it goes to a dead-letter queue. A second consumer logs
it there so someone can fix the purchase by hand.

The API is stateless and uses JWTs, with Spring Security checking roles per route and HTTP method.
On the frontend, Astro middleware redirects people away from pages they can't use.

## Preventing double check-in

The case we cared about most was two staff members scanning the same QR code at almost the same
moment. Without protection, both requests would read "not validated yet" and let the guest in.

Validation loads the purchase with a pessimistic write lock (`SELECT … FOR UPDATE` under JPA). The
second request waits for the first transaction to commit, sees that the ticket has already been
validated, and gets back `409 Conflict`. The scanner shows "Already validated — entry denied".

We tested it with two phones scanning the same QR code at once.

## What I'd do differently

We only lower the stock after payment. The update is conditional
(`… SET quantity = quantity - 1 WHERE quantity >= 1`), so we can't issue more tickets than we have,
but two guests can still both pay for the last one. The second purchase then never completes, and we
don't refund it automatically.

I'd reserve the ticket when the checkout session is created and release it if the guest cancels or
the session expires.
