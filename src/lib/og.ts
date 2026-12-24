import { readFile } from "node:fs/promises";
import { join } from "node:path";
import satori, { type Font } from "satori";
import sharp from "sharp";

export interface OgCard {
  title: string;
  /** Monospace line above the title. Items starting with `#` are drawn as tags. */
  meta?: string[];
  description?: string;
  /** Replaces the description with a larger line whose ending is highlighted. */
  tagline?: { text: string; highlight: string };
}

type Style = Record<string, string | number>;
type Child = string | { type: string; props: { style: Style; children: Child | Child[] } };

const WIDTH = 1200;
const HEIGHT = 630;
const PADDING = 72;

/** The dark theme colors from global.css. */
const color = {
  background: "#1f2329",
  primary: "#ea1818",
  secondary: "#0093bd",
  muted: "#b0b0b0",
  text: "#ffe5da",
};

const sans = "Geist, Geist Ext";
const mono = "JetBrains Mono, JetBrains Mono Ext";

const loadFont = async (
  name: string,
  pkg: string,
  subset: string,
  weight: 400 | 500 | 700 | 800,
): Promise<Font> => ({
  name,
  weight,
  style: "normal",
  data: await readFile(
    join(
      process.cwd(),
      `node_modules/@fontsource/${pkg}/files/${pkg}-${subset}-${weight}-normal.woff`,
    ),
  ),
});

const fonts = await Promise.all([
  loadFont("Geist", "geist", "latin", 400),
  loadFont("Geist", "geist", "latin", 700),
  loadFont("Geist Ext", "geist", "latin-ext", 400),
  loadFont("Geist Ext", "geist", "latin-ext", 700),
  loadFont("JetBrains Mono", "jetbrains-mono", "latin", 500),
  loadFont("JetBrains Mono", "jetbrains-mono", "latin", 800),
  loadFont("JetBrains Mono Ext", "jetbrains-mono", "latin-ext", 500),
]);

const box = (style: Style, children: Child | Child[]): Child => ({
  type: "div",
  props: { style: { display: "flex", ...style }, children },
});

/** Grid, glows and corner marks, matching components/ui/grid-bg.vue. */
const backdrop = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
  <defs>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 .5H.5V40" fill="none" stroke="${color.text}" stroke-opacity=".06"/>
    </pattern>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/>
    </linearGradient>
    <mask id="mask"><rect width="100%" height="100%" fill="url(#fade)"/></mask>
    <radialGradient id="blue">
      <stop stop-color="${color.secondary}" stop-opacity=".2"/><stop offset="1" stop-color="${color.secondary}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="red">
      <stop stop-color="${color.primary}" stop-opacity=".13"/><stop offset="1" stop-color="${color.primary}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="${color.background}"/>
  <rect width="100%" height="100%" fill="url(#grid)" mask="url(#mask)"/>
  <circle cx="1160" cy="20" r="460" fill="url(#blue)"/>
  <circle cx="20" cy="640" r="420" fill="url(#red)"/>
  <path d="M28 52V28H52M1148 28H1172V52M1172 578V602H1148M52 602H28V578" fill="none" stroke="${color.text}" stroke-opacity=".35" stroke-width="2"/>
</svg>`;

/** Small version of the favicon. */
const mark = box(
  {
    alignItems: "center",
    justifyContent: "center",
    width: 68,
    height: 56,
    borderRadius: 10,
    border: "2px solid rgba(255, 229, 218, 0.25)",
    backgroundColor: color.background,
    fontFamily: mono,
    fontWeight: 800,
    fontSize: 28,
  },
  ["MC", box({ width: 6, height: 24, marginLeft: 4, backgroundColor: color.primary }, "")],
);

const footer = (showName: boolean) =>
  box({ alignItems: "center", justifyContent: "space-between", width: "100%", fontSize: 28 }, [
    box({ alignItems: "center" }, [
      mark,
      ...(showName ? [box({ marginLeft: 20 }, "Michael Cecchini")] : []),
    ]),
    box({ fontFamily: mono, fontWeight: 500, fontSize: 26, color: color.muted }, "cecco25.vercel.app"),
  ]);

function titleSize(title: string): number {
  if (title.length <= 24) return 92;
  if (title.length <= 48) return 78;
  return 62;
}

function layout({ title, meta = [], description, tagline }: OgCard): Child {
  const content: Child[] = [];

  if (meta.length > 0) {
    content.push(
      box(
        { gap: 24, marginBottom: 20, fontFamily: mono, fontWeight: 500, fontSize: 28 },
        meta.map((item) =>
          box({ color: item.startsWith("#") ? color.secondary : color.muted }, item),
        ),
      ),
    );
  }

  content.push(
    box(
      {
        display: "block",
        fontSize: tagline ? 112 : titleSize(title),
        fontWeight: 700,
        lineHeight: 1.1,
        letterSpacing: "-0.03em",
        textWrap: "balance",
        lineClamp: 3,
      },
      title,
    ),
  );

  if (tagline) {
    content.push(
      box({ marginTop: 24, fontSize: 46, whiteSpace: "pre" }, [
        box({}, `${tagline.text} `),
        box({ color: color.primary, fontWeight: 700 }, tagline.highlight),
      ]),
    );
  } else if (description) {
    content.push(
      box(
        {
          display: "block",
          marginTop: 24,
          fontSize: 32,
          lineHeight: 1.4,
          color: color.muted,
          lineClamp: 2,
        },
        description,
      ),
    );
  }

  return box(
    {
      flexDirection: "column",
      width: "100%",
      height: "100%",
      padding: PADDING,
      boxSizing: "border-box",
      fontFamily: sans,
      color: color.text,
    },
    [
      box({ flexDirection: "column", flexGrow: 1, justifyContent: tagline ? "center" : "flex-start" }, content),
      footer(!tagline),
    ],
  );
}

export async function renderOgImage(card: OgCard): Promise<Buffer> {
  const text = await satori(layout(card), {
    width: WIDTH,
    height: HEIGHT,
    fonts,
  });

  return sharp(Buffer.from(backdrop))
    .composite([{ input: Buffer.from(text) }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}
