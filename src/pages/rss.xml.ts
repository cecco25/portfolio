import rss from "@astrojs/rss";
import { getPosts } from "@lib/posts";
import type { APIRoute } from "astro";

export const GET: APIRoute = async (context) => {
  const posts = await getPosts();

  return rss({
    title: "Michael Cecchini · Blog",
    description:
      "Notes from a curious developer: new things in web and AI, explained as I learn them.",
    site: context.site!,
    items: posts.map(({ id, data }) => ({
      title: data.title,
      description: data.description,
      pubDate: data.pubDate,
      categories: data.tags,
      link: `/blog/${id}/`,
    })),
    customData: "<language>en</language>",
  });
};
