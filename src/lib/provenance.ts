import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { MarkdownHeading } from 'astro';

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface SourceHeader {
  label: string;
  shortLabel: string;
  href: string;
}

export interface PageProvenance {
  section: string;
  band: string;
  sectionLabel: string;
  isReference: boolean;
  confidence: ConfidenceLevel | null;
  sources: SourceHeader[];
  hasInferred: boolean;
  hasUnknown: boolean;
  hasSourcesSection: boolean;
  hasOpenQuestions: boolean;
  scopeNote: string | null;
}

const SECTION_META: Record<string, { band: string; label: string; scope?: string }> = {
  play: { band: 'Play & Mod', label: 'Play', scope: 'Native PC port · Enhanced / Classic' },
  modding: { band: 'Play & Mod', label: 'Mod', scope: 'OverrideDisc & bof3-tools' },
  guides: { band: 'Play & Mod', label: 'Editing guides', scope: 'Step-by-step data editing' },
  concepts: { band: 'Reverse Engineering', label: 'Concepts' },
  systems: { band: 'Reverse Engineering', label: 'Systems' },
  formats: { band: 'Reverse Engineering', label: 'Formats' },
  data: { band: 'Reverse Engineering', label: 'Data tables' },
  appendix: { band: 'Archive', label: 'Appendix', scope: 'Reference index' },
};

const REFERENCE_SECTIONS = new Set(['concepts', 'systems', 'formats', 'data']);
const CONFIDENCE_RE = /^-\s+\*\*Confidence:\*\*\s+(high|medium|low)\b/im;
const SOURCE_RE = /^Source:\s+\[`([^`]+)`\]\((https:\/\/github\.com\/raulcorreia7\/bof3-decomp\/[^)]+)\)/gm;

function readRawBody(body: string | undefined, filePath: string | undefined): string {
  if (typeof body === 'string' && body.length > 0) return body;
  if (filePath) {
    const abs = resolve(filePath);
    if (existsSync(abs)) return readFileSync(abs, 'utf8');
  }
  return '';
}

function shortenHeaderPath(label: string): string {
  return label.replace(/^include\//, '');
}

export function getPageProvenance(
  id: string,
  body: string | undefined,
  filePath: string | undefined,
  headings: MarkdownHeading[] = [],
): PageProvenance {
  const cleanId = id.replace(/\.(md|mdx)$/, '').replace(/\/index$/, '');
  const section = cleanId.split('/')[0] || 'appendix';
  const meta = SECTION_META[section] ?? { band: 'Archive', label: section };
  const raw = readRawBody(body, filePath);

  const isReference = REFERENCE_SECTIONS.has(section) || cleanId === 'appendix/version';
  const confMatch = raw.match(CONFIDENCE_RE);
  const confidence = confMatch ? (confMatch[1].toLowerCase() as ConfidenceLevel) : null;

  const seen = new Set<string>();
  const sources: SourceHeader[] = [];
  for (const match of raw.matchAll(SOURCE_RE)) {
    const label = match[1];
    const href = match[2];
    if (seen.has(label)) continue;
    seen.add(label);
    sources.push({ label, shortLabel: shortenHeaderPath(label), href });
  }

  const headingSlugs = new Set(headings.map((h) => h.slug));
  const hasSourcesSection = headingSlugs.has('sources-and-confidence');
  const hasOpenQuestions = headingSlugs.has('open-questions');

  // Count evidence markers only on technical reference specs outside notation docs.
  const inspectMarkers = isReference && cleanId !== 'concepts/notation';
  const hasInferred = inspectMarkers && raw.includes('`[inferred]`');
  const hasUnknown = inspectMarkers && raw.includes('`[unknown]`');

  return {
    section,
    band: meta.band,
    sectionLabel: meta.label,
    isReference,
    confidence,
    sources,
    hasInferred,
    hasUnknown,
    hasSourcesSection,
    hasOpenQuestions,
    scopeNote: isReference ? null : (meta.scope ?? null),
  };
}
