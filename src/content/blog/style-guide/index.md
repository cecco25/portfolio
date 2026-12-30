---
title: Blog style guide
description: A draft showing how each Markdown element looks. Copy it to start a new post.
pubDate: 2026-12-23
tags: [web, ai]
draft: true
---

Copy this folder to start a new post. The folder name becomes the URL, so `my-first-post/index.md`
is published at `/blog/my-first-post`. A post without images can be a single `my-first-post.md`
file instead. Set `draft: false` when it's ready.

## Text

A normal paragraph with **bold text**, some _emphasis_, a [link](https://astro.build) and a bit of
`inline code`.

> A quote, for a line someone else said better.

## Lists

- An unordered item
- Another one, long enough to wrap onto a second line on a phone, to check that the indent holds
- A third

1. First step
2. Second step
3. Third step

## Code

```ts
export async function getPosts() {
  const posts = await getCollection("blog", ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}
```

### A smaller heading

`h3` headings sit inside a section and don't appear in the contents sidebar.

## Images and tables

![Diagram of the publishing flow: write, push, publish](./diagram.svg)

| Field         | Required | Notes                                                                                           |
| ------------- | -------- | ----------------------------------------------------------------------------------------------- |
| `title`       | yes      |                                                                                                 |
| `description` | yes      | Shown in the list and the feed                                                                  |
| `pubDate`     | yes      | `YYYY-MM-DD`                                                                                    |
| `updatedDate` | no       | Shown below the description                                                                     |
| `tags`        | no       | See [`content.config.ts`](https://github.com/cecco25/portfolio/blob/main/src/content.config.ts) |
| `draft`       | no       | `true` hides it from the build                                                                  |

---

The contents sidebar shows only when a post has three or more `##` sections, like this one.
