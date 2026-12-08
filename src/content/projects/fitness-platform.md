---
title: Fitness Platform
description: A platform where fitness professionals build standardized assessments, share them with participants, and get scored reports back automatically.
order: 1
stack: [Next.js, React, MariaDB, TypeScript, Prisma, Tailwind CSS, Better-Auth]
role: Full-stack developer (2-person team)
type: Web app + PWA, deployed on Plesk via GitHub Actions
timeline: Nov 2025 – present
---

## The problem

Our client runs standardized fitness and wellbeing assessments: handgrip strength, sit-and-reach,
balance, VO₂max on a cycle ergometer, and psychological scales like POMS-SF and Flourishing. Each
one has its own scoring rules, and they were all worked out by hand.

Tracking a participant's progress meant digging through old sheets. There was no clean way to share
a test with a group for a set period, and participants entered their age, weight, and height again
for every test.

## What we built

A web app, also installable as a PWA, with two sides to it.

- **Admins** build questionnaires from assessment templates or from scratch, with four question
  types, validation and scoring rules, and drag-and-drop ordering. They share them with users or
  groups for a fixed time window.
- **Participants** fill them in from any device and are notified by email, push, or in-app.

Eight standardized assessments are scored as soon as they're submitted. Admins get per-sheet and
per-folder reports, PDF exports, and charts showing how each participant changes over repeated
sessions. Access is role-based (user, admin, developer), built on Better Auth.

Deploys to Plesk go through a manually triggered GitHub Action that also drafts a changelog.

## Key decisions

**One module per assessment.** No two formulas are alike, so each template is a self-contained
module that declares its own questions and calculations. Storage and reporting are shared. Adding an
assessment means writing one new module.

**Typed JSON for configuration.** Every assessment needs a differently shaped configuration. Storing
it as JSON means a new template doesn't need a migration, and `prisma-json-types-generator` keeps
those columns typed, so the compiler still catches mistakes.

**Asking for profile data only once.** Age, sex, weight, and height showed up in almost every
template, so we added a `PROFILE` section whose questions map to fields on the user. The app
includes only the ones a questionnaire's calculations use and prefills them with the latest values.
Participants can still correct them.

**Shared services, one folder per feature.** Business logic used to sit inside API routes. We moved
it into services such as `section.service.ts`, so Server Actions and REST endpoints run the same
code. Each of the twelve domains has its own folder in `src/features/`, which keeps a change to
reports from leaking into sharing.

**A separate mobile editor.** The question editors were unusable on small screens at first. We
collapsed them into compact rows with a layout built for phones.
