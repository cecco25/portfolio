---
title: Parcel Delivery Platform
description: A platform where dispatchers plan delivery routes on a map and couriers scan, deliver, and sign off parcels from their phones.
order: 2
stack: [Next.js, React, MariaDB, TypeScript, Prisma, Leaflet, Shadcn UI, Better-Auth]
role: Full-stack developer (2-person team)
type: Web app + PWA for couriers in the field
timeline: Jun 2025 – present
---

## The problem

Our client delivers parcels for several carriers across a set of postal areas. Every morning
someone has to decide which courier takes which parcels and in what order. During the day, everyone
needs to know what has been delivered, what failed, and what has to go out again tomorrow.

Dispatchers sit at a desk and think in maps, areas, and routes. Couriers are on the street with a
phone in one hand and a parcel in the other, so anything that takes more than a couple of taps won't
get used.

## What we built

A web app, installable on phones as a PWA, with a side for each of them.

- **Dispatchers** see every unassigned parcel on a map. They draw a shape around an area to put all
  its parcels into a route, assign it to a courier, and optimize the stop order with one click. They
  also manage users, postal areas, and settings.
- **Couriers** work through their route stop by stop. They scan each barcode and record a delivery, a
  failed attempt, or a new date. A delivery saves where the parcel was left (door, reception, a
  neighbour, a safe place) and the recipient's signature.

When the last parcel on a route is dealt with, the route closes itself.

## Key decisions

**Automatic routes.** Each courier covers a list of postal codes. When they start the day, the app
builds their route from every pending parcel in those codes. Admins can also let any parcel a
courier scans go straight into that day's route. Both are toggles in the settings.

**Route optimization with a fallback.** Stop order comes from OSRM's trip service, starting at the
warehouse and ending at the last delivery. Our first version trusted OSRM completely and broke on
long routes, long URLs, and the occasional bad response. Requests now time out and retry, long URLs
use a compact encoding, and the app checks that every parcel comes back exactly once. If OSRM still
fails, or the route has too many stops, we use a nearest-neighbour ordering. A 2-opt pass then
untangles crossing paths.

**Permissions per action.** Every API route is wrapped in a `withPermission` helper that checks a
specific action, such as `parcel: ['deliver']` or `route: ['start']`. Couriers can deliver, fail,
and reschedule parcels, but only admins can delete them or change settings. The rules live in one
file, on top of Better Auth, which replaced Auth.js mid-project.

**A log of every action.** The app records who did what, and to which parcel or route. A question
about a parcel can be answered from its history instead of a phone call.

**Courier screens for one hand and bad light.** They have big touch targets, a torch toggle on the
scanner, manual entry for damaged labels, and a scan history that shows which codes have been saved.

**A repository layer.** In our largest refactor, we moved database queries into repositories and
business logic into services, leaving routes as thin wrappers.
