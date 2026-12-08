---
title: Nightclub Ticketing
description: A distributed system where a club publishes events, sells tickets online, and checks guests in at the door by scanning a QR code.
order: 4
kind: university
stack: [Spring Boot, Astro.js, PostgreSQL, RabbitMQ, Vue, Stripe, Docker, Traefik]
role: Full-stack developer (2-person team)
type: University project · Parallel and Distributed Systems
timeline: Apr – May 2026
---

## The brief

This was our project for the Parallel and Distributed Systems course. The task was to build a
production-like system out of separate services, using asynchronous messaging, consistency under
concurrent access, and services that don't care where the others are running.

We picked a nightclub because it covers a lot in a small space. The club publishes events, people
buy tickets online, and on the night someone at the door has to tell a valid ticket from a
screenshot that has already been used.

## What we built

- **Guests** browse upcoming events, sign up, and buy a ticket through Stripe Checkout (in test
  mode). Shortly after paying, a QR code for the ticket appears in their account.
- **Admins** manage events, ticket types, prices, and sale windows, follow purchases from a
  dashboard, and check guests in by scanning the QR code with their phone.

The whole thing starts with a single `docker compose up`.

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

Stripe can deliver the same webhook more than once, so confirming an already-completed purchase does
nothing. If generating the QR code keeps failing, the message goes to a dead-letter queue, where it
waits for someone to look at it.

The API is stateless and uses JWTs, with Spring Security checking roles per route and HTTP method.
On the frontend, Astro middleware redirects people away from pages they can't use.

## Preventing double check-in

The case we cared about most was two staff members scanning the same QR code at almost the same
moment. Without protection, both requests would read "not validated yet" and let the guest in.

Validation loads the purchase with a pessimistic write lock (`SELECT … FOR UPDATE` under JPA). The
second request waits for the first transaction to commit, sees that the ticket has already been
validated, and gets back `409 Conflict`. The scanner shows "Already validated — entry denied".

We tested it the obvious way: two phones, one QR code, scanning together.

## What I'd do differently

The lock protects check-in, but not stock. Lowering the available quantity on confirmation is a
plain read-then-write, so two payments landing at exactly the same time for the last ticket could
both succeed. A conditional update (`… SET quantity = quantity - 1 WHERE quantity > 0`) or the same
row lock would close that gap. I'd also deduct stock when the checkout session is created, so guests
can't pay for a ticket that has already sold out.
