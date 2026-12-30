import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    order: z.number(),
    kind: z.enum(["client", "university"]).default("client"),
    stack: z.array(z.string()),
    role: z.string(),
    type: z.string(),
    repo: z.url().optional(),
    outcomes: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
  }),
});

export const BLOG_TAGS = ["web", "ai", "tech", "software-design", "books"] as const;

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.enum(BLOG_TAGS)).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, blog };
