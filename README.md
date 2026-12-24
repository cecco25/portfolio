# Portfolio

My personal site and blog, built with Astro. Live at https://cecco25.vercel.app.

## Commands

```sh
pnpm install
pnpm dev      # localhost:4321
pnpm build    # output in dist/
pnpm preview
```

## Writing a post

1. Add `src/content/blog/my-post.md`, or a `my-post/` folder with an `index.md` if the post has images. The name becomes the URL: `/blog/my-post`.
2. Start with this frontmatter:

   ```yaml
   ---
   title: Post title
   description: One or two sentences for the post list, search results and RSS.
   pubDate: 2027-01-10
   tags: [web]
   draft: true
   ---
   ```

3. Run `pnpm dev` to preview it. Drafts only show locally.
4. Set `draft: false` and push. Vercel deploys it.

The og image is generated from the title, description, date and tags.

Tags have to be listed in `BLOG_TAGS` in `src/content.config.ts`. `src/content/blog/style-guide/` shows every Markdown element.
