import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLinksValidator from 'starlight-links-validator';
import starlightLlmsTxt from 'starlight-llms-txt';
import mermaid from 'astro-mermaid';
import nav from './nav.json' with { type: 'json' };
import llmsLinks from './integrations/llms-links.mjs';

const site = 'https://raulcorreia7.github.io';
const base = '/bof3-wiki';
const repository = 'https://github.com/raulcorreia7/bof3-wiki';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [
    // astro-mermaid must come before Starlight.
    mermaid({
      autoTheme: true,
      enableLog: false,
      // Diagrams must fit the content column at full text size: wrap labels and tighten spacing.
      mermaidConfig: {
        flowchart: { wrappingWidth: 130, nodeSpacing: 16, rankSpacing: 32, padding: 8, useMaxWidth: false },
        sequence: { wrap: false, width: 110, actorMargin: 8, boxMargin: 6, diagramMarginX: 8, diagramMarginY: 8, messageMargin: 28, messageFontSize: 13, actorFontSize: 13, noteFontSize: 13, useMaxWidth: false },
        state: { nodeSpacing: 16, rankSpacing: 32, useMaxWidth: false },
      },
    }),
    starlight({
      title: 'Breath of Fire III',
      favicon: '/favicon.svg',
      description:
        'Guides for playing, modding and developing Breath of Fire III (US, PlayStation), plus complete file-format and runtime specifications.',
      social: [{ icon: 'github', label: 'GitHub', href: repository }],
      editLink: { baseUrl: `${repository}/edit/main/` },
      lastUpdated: true,
      customCss: ['./src/styles/wiki.css'],
      components: {
        Header: './src/components/Header.astro',
        SiteTitle: './src/components/SiteTitle.astro',
        Sidebar: './src/components/Sidebar.astro',
        PageTitle: './src/components/PageTitle.astro',
        Hero: './src/components/Hero.astro',
        Footer: './src/components/Footer.astro',
      },
      head: [
        { tag: 'meta', attrs: { name: 'theme-color', content: '#0a0f1d', media: '(prefers-color-scheme: dark)' } },
        { tag: 'meta', attrs: { name: 'theme-color', content: '#f6efe0', media: '(prefers-color-scheme: light)' } },
        {
          tag: 'script',
          content:
            "(()=>{try{const s=localStorage.getItem('bof3-window-style');if(s==='sapphire'||s==='slate'||s==='chrysm'||s==='crimson'){document.documentElement.dataset.bofWindow=s;}else{document.documentElement.dataset.bofWindow='sapphire';}}catch{document.documentElement.dataset.bofWindow='sapphire';}})();",
        },
        { tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' } },
        { tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' } },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&display=swap',
          },
        },
        { tag: 'script', attrs: { src: `${base}/wiki.js`, defer: true } },
        { tag: 'script', attrs: { src: `${base}/diagram-zoom.js`, defer: true } },
      ],
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      sidebar: [
        { slug: 'index' },
        ...nav.map(({ label, items }) => ({ label, items: items.map((slug) => ({ slug })) })),
      ],
      plugins: [
        starlightLinksValidator({ errorOnRelativeLinks: false, errorOnInvalidHashes: true }),
        starlightLlmsTxt({
          projectName: 'Breath of Fire III wiki',
          description:
            'Player, modder and developer guides plus complete file-format, memory-layout and runtime specifications for Breath of Fire III (US, PlayStation).',
          customSets: [
            { label: 'Play', paths: ['play/**'], description: 'Getting started, controls, pause overlay, visual presets, audio and saves.' },
            { label: 'Mod', paths: ['modding/**'], description: 'PK4 and mod.toml packs, --asset-pack overrides, disc and EMI formats, tools and save editing.' },
            { label: 'Editing guides', paths: ['guides/**'], description: 'How to change each type of data and what to keep intact.' },
            { label: 'Concepts', paths: ['concepts/**'], description: 'Notation, memory map, frame loop, scheduler and loading.' },
            { label: 'Systems', paths: ['systems/**'], description: 'How each part of the game runs.' },
            { label: 'Formats', paths: ['formats/**'], description: 'Byte layouts of the files on the disc.' },
            { label: 'Data tables', paths: ['data/**'], description: 'Row layouts of the tables in RAM and in the archives.' },
            { label: 'Appendix', paths: ['appendix/**'], description: 'Glossary, open questions, coverage and sources.' },
          ],
        }),
      ],
    }),
    llmsLinks({ site, base }),
  ],
});
