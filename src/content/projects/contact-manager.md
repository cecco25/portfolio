---
title: Newsletter Contact Manager
description: An internal tool that finds sales agents' contacts who aren't on the company newsletter yet and adds them to Mailchimp.
order: 3
stack: [Laravel, React, MySQL, Inertia, TypeScript, Mailchimp, Tailwind CSS, Shadcn UI, Google]
role: Full-stack developer (2-person team)
type: Internal web app for a sales team
timeline: Apr – Aug 2025
---

## The problem

Our client's sales agents keep customers and prospects in their Google contacts. Marketing runs the
newsletter from Mailchimp, and the official customer list lives in the company ERP. None of them
were connected.

Growing the newsletter meant exporting CSVs from all three and comparing email addresses by hand:
who is already subscribed, who unsubscribed and must not be added back, who is already a customer.
It was slow and easy to get wrong.

## What we built

A web app where each agent signs in, connects their Google account once, and gets a list of new
contacts: not in Mailchimp in any state, not already in the ERP under their name, and not on their
personal "never add" list.

The list opens in a spreadsheet-like editor. Agents fix names, fill in the company, sector, type,
and region, edit many rows at once, and send contacts to Mailchimp. Each one is tagged with the
agent's name, so marketing knows who the subscriber belongs to. In the first version, agents
downloaded a CSV, edited it, and uploaded it to Mailchimp themselves.

Agents work their own contacts. Editors look after ERP records no agent covers, such as suppliers,
and admins manage users and settings.

It's built with Laravel and Inertia: controllers render React pages directly, so there is no
separate API to maintain.

## Key decisions

**A local copy of Mailchimp.** Checking Mailchimp live would mean paging through the whole audience
on every request. A scheduled command copies it into our database twice a day, a hundred members at
a time. An interrupted sync resumes where it stopped, or restarts if the audience size has changed.
Contacts added from the app are saved locally straight away, so they don't show up as new again.

**Reading the ERP's CSV export.** The ERP already dropped a CSV on an FTP server, so the app reads
that. It skips `NULL` emails, looks for a phone number across three columns, and matches each
record to its agent by name.

**Never re-adding someone who opted out.** Emails are compared in lowercase, and anyone who was ever
subscribed, unsubscribed, or cleaned in Mailchimp is excluded. The app also refuses to send a
contact if the agent's name doesn't match a Mailchimp group, so no subscriber ends up without an
owner.

**Staying connected to Google.** Agents grant read-only access to their contacts and "other
contacts" (the people Gmail remembers from past emails). The app renews access tokens when they
expire. If Google revokes access, the agent is asked to reconnect.
