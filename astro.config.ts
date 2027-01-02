import starlight from "@astrojs/starlight";
import mermaid from "astro-mermaid";
import { defineConfig } from "astro/config";
import starlightLinksValidator from "starlight-links-validator";
import starlightLlmsTxt from "starlight-llms-txt";
import llmsLinks from "./integrations/llms-links.ts";
import nav from "./nav.json" with { type: "json" };

const site = "https://raulcorreia7.github.io";
const base = "/bof3-wiki";
const repository = "https://github.com/raulcorreia7/bof3-wiki";

export default defineConfig({
  site,
  base,
  trailingSlash: "always",
  build: { concurrency: 8 },
  integrations: [
    // astro-mermaid must come before Starlight.
    mermaid({
      autoTheme: true,
      enableLog: false,
      // Diagrams must fit the content column at full text size: wrap labels and tighten spacing.
      mermaidConfig: {
        flowchart: {
          wrappingWidth: 130,
          nodeSpacing: 16,
          rankSpacing: 32,
          padding: 8,
          useMaxWidth: false,
        },
        sequence: {
          wrap: false,
          width: 110,
          actorMargin: 8,
          boxMargin: 6,
          diagramMarginX: 8,
          diagramMarginY: 8,
          messageMargin: 28,
          messageFontSize: 13,
          actorFontSize: 13,
          noteFontSize: 13,
          useMaxWidth: false,
        },
        state: { nodeSpacing: 16, rankSpacing: 32, useMaxWidth: false },
      },
    }),
    starlight({
      title: "Breath of Fire III",
      favicon: "/icon.png",
      description:
        "Guides for playing, modding and developing Breath of Fire III (US, PlayStation), plus complete file-format and runtime specifications.",
      social: [{ icon: "github", label: "GitHub", href: repository }],
      editLink: { baseUrl: `${repository}/edit/main/` },
      lastUpdated: true,
      customCss: ["./src/styles/mermaid.css"],
      head: [
        {
          tag: "meta",
          attrs: { name: "theme-color", content: "#17181c", media: "(prefers-color-scheme: dark)" },
        },
        {
          tag: "meta",
          attrs: {
            name: "theme-color",
            content: "#ffffff",
            media: "(prefers-color-scheme: light)",
          },
        },
        { tag: "link", attrs: { rel: "apple-touch-icon", href: `${base}/apple-touch-icon.png` } },
        { tag: "meta", attrs: { property: "og:image", content: `${site}${base}/og-image.jpg` } },
        { tag: "meta", attrs: { property: "og:image:width", content: "1200" } },
        { tag: "meta", attrs: { property: "og:image:height", content: "630" } },
        {
          tag: "meta",
          attrs: {
            property: "og:image:alt",
            content: "Breath of Fire III classic logo and wiki title",
          },
        },
        { tag: "meta", attrs: { name: "twitter:image", content: `${site}${base}/og-image.jpg` } },
      ],
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      sidebar: [
        { slug: "index" },
        ...nav.map(({ label, items }) => ({ label, items: items.map((slug) => ({ slug })) })),
      ],
      plugins: [
        starlightLinksValidator({ errorOnRelativeLinks: false, errorOnInvalidHashes: true }),
        starlightLlmsTxt({
          projectName: "Breath of Fire III wiki",
          description:
            "Player, modder and developer guides plus complete file-format, memory-layout and runtime specifications for Breath of Fire III (US, PlayStation).",
          customSets: [
            {
              label: "Play",
              paths: ["play/**"],
              description:
                "Getting started, controls, settings overlay, visual presets, audio and saves.",
            },
            {
              label: "Mod",
              paths: ["modding/**"],
              description:
                "PK4 and mod.toml packs, --asset-pack overrides, disc and EMI formats, tools and save editing.",
            },
            {
              label: "Editing guides",
              paths: ["guides/**"],
              description: "How to change each type of data and what to keep intact.",
            },
            {
              label: "Concepts",
              paths: ["concepts/**"],
              description: "Notation, memory map, frame loop, scheduler and loading.",
            },
            {
              label: "Systems",
              paths: ["systems/**"],
              description: "How each part of the game runs.",
            },
            {
              label: "Formats",
              paths: ["formats/**"],
              description: "Byte layouts of the files on the disc.",
            },
            {
              label: "Data tables",
              paths: ["data/**"],
              description: "Row layouts of the tables in RAM and in the archives.",
            },
            {
              label: "Appendix",
              paths: ["appendix/**"],
              description: "Glossary, open questions, coverage and sources.",
            },
          ],
        }),
      ],
    }),
    llmsLinks({ site, base }),
  ],
});
