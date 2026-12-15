export const BASE = '/bof3-wiki';

export interface EcosystemItem {
  id: string;
  label: string;
  href: string;
  summary: string;
  external: boolean;
}

export const ECOSYSTEM_LINKS: EcosystemItem[] = [
  {
    id: 'classic',
    label: 'Classic',
    href: 'https://github.com/raulcorreia7/bof3-classic',
    summary: 'Console-faithful native desktop port',
    external: true,
  },
  {
    id: 'enhanced',
    label: 'Enhanced',
    href: 'https://github.com/raulcorreia7/bof3-enhanced',
    summary: 'C++23 native port with widescreen, overlay, and mods',
    external: true,
  },
  {
    id: 'decomp',
    label: 'Decomp',
    href: 'https://github.com/raulcorreia7/bof3-decomp',
    summary: '428/428 byte-matching PS1 C89 decompilation',
    external: true,
  },
  {
    id: 'tools',
    label: 'Tools',
    href: 'https://github.com/raulcorreia7/bof3-tools',
    summary: 'Rust CLI and bof3-edit GUI for disc and EMI archives',
    external: true,
  },
  {
    id: 'player',
    label: 'Player',
    href: 'https://github.com/raulcorreia7/bof3-player',
    summary: 'Standalone PS1 disc audio player (VAB, SEQ/SEP, XA)',
    external: true,
  },
  {
    id: 'mods',
    label: 'Mods',
    href: 'https://github.com/raulcorreia7/bof3-mods',
    summary: 'Public mod pack releases for bof3-enhanced',
    external: true,
  },
];

export const REPO_LINKS = [
  { label: 'bof3-decomp', href: 'https://github.com/raulcorreia7/bof3-decomp' },
  { label: 'bof3-classic', href: 'https://github.com/raulcorreia7/bof3-classic' },
  { label: 'bof3-enhanced', href: 'https://github.com/raulcorreia7/bof3-enhanced' },
  { label: 'bof3-mods', href: 'https://github.com/raulcorreia7/bof3-mods' },
  { label: 'bof3-tools', href: 'https://github.com/raulcorreia7/bof3-tools' },
  { label: 'bof3-player', href: 'https://github.com/raulcorreia7/bof3-player' },
  { label: 'bof3-wiki', href: 'https://github.com/raulcorreia7/bof3-wiki' },
];
