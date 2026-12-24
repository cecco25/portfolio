import { renderOgImage, type OgCard } from "@lib/og";
import { formatDate, getPosts } from "@lib/posts";
import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";

interface Props {
  card: OgCard;
}

const home: OgCard = {
  title: "Michael Cecchini",
  tagline: { text: "Full-Stack Developer, from", highlight: "schema to screen" },
};

export const getStaticPaths = (async () => {
  const posts = await getPosts();
  const projects = await getCollection("projects");

  return [
    { params: { slug: "home" }, props: { card: home } },
    ...posts.map(({ id, data }) => ({
      params: { slug: `blog/${id}` },
      props: {
        card: {
          title: data.title,
          description: data.description,
          meta: [formatDate(data.pubDate), ...data.tags.map((tag) => `#${tag}`)],
        },
      },
    })),
    ...projects.map(({ id, data }) => ({
      params: { slug: `projects/${id}` },
      props: {
        card: {
          title: data.title,
          description: data.description,
          meta: [data.kind === "university" ? "University project" : "Project"],
        },
      },
    })),
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute<Props> = async ({ props }) =>
  new Response(new Uint8Array(await renderOgImage(props.card)), {
    headers: { "Content-Type": "image/png" },
  });
