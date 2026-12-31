import type { SchemaFinding } from "../types/validation.ts";

const BANNED_PROSE_WORDS = [
  "ameliorate",
  "ascertain",
  "bespoke",
  "best-in-class",
  "cognizant",
  "commence",
  "cutting-edge",
  "delve",
  "effortless",
  "elevate",
  "empower",
  "endeavor",
  "facilitate",
  "game-changing",
  "groundbreaking",
  "harness",
  "holistic",
  "industry-leading",
  "leverage",
  "next-generation",
  "orchestrate",
  "paradigm",
  "powerful",
  "realm",
  "relentlessly",
  "revolutionize",
  "robust",
  "ruthlessly",
  "seamless",
  "spearhead",
  "state-of-the-art",
  "streamline",
  "supercharge",
  "synergy",
  "tapestry",
  "unlock",
  "utilize",
  "world-class",
] as const;

const BANNED_WORD_PATTERNS: readonly {
  readonly label: string;
  readonly regex: RegExp;
}[] = BANNED_PROSE_WORDS.map((word) => ({
  label: word,
  regex: new RegExp(`\\b${word}\\b`, "i"),
}));

const BANNED_PHRASE_PATTERNS: readonly {
  readonly label: string;
  readonly regex: RegExp;
}[] = [
  { label: "in this section", regex: /\bin this section\b/i },
  { label: "it is worth noting", regex: /\bit is worth noting\b/i },
  { label: "in conclusion", regex: /\bin conclusion\b/i },
  { label: "in order to", regex: /\bin order to\b/i },
  { label: "allows you to easily", regex: /\ballows you to easily\b/i },
  { label: "designed to help you", regex: /\bdesigned to help you\b/i },
];

const BANNED_PUNCTUATION_PATTERNS: readonly {
  readonly label: string;
  readonly regex: RegExp;
}[] = [
  { label: "em-dash (—)", regex: /\u2014/ },
  { label: "spaced en-dash ( – )", regex: /\s\u2013\s/ },
  { label: "repeated exclamation (!!)", regex: /!!+/ },
];

/** Counts whitespace-delimited words across a Markdown document. */
export function countMarkdownWords(rawMarkdown: string): number {
  const trimmed = rawMarkdown.trim();
  return trimmed.length === 0 ? 0 : trimmed.split(/\s+/).length;
}

/** Collects H2 (`## `) headings outside frontmatter and fenced code blocks. */
export function extractMarkdownH2Headings(rawMarkdown: string): Set<string> {
  const lines = rawMarkdown.replace(/\r\n/g, "\n").split("\n");
  const headings = new Set<string>();
  let idx = 0;

  if (lines[0]?.trim() === "---") {
    idx = 1;
    while (idx < lines.length && lines[idx]?.trim() !== "---") {
      idx += 1;
    }
    idx += 1;
  }

  let inFence = false;
  for (; idx < lines.length; idx += 1) {
    const line = lines[idx] ?? "";
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) {
      continue;
    }
    const match = /^##\s+(.+?)\s*$/.exec(line);
    if (match?.[1] !== undefined) {
      headings.add(match[1]);
    }
  }

  return headings;
}

/**
 * Checks prose lines (skipping frontmatter, fenced code blocks, inline code,
 * and URLs) against plain-writing punctuation and filler bans.
 */
export function validatePlainWritingProse(
  rawMarkdown: string,
  instancePathPrefix: string,
  findings: SchemaFinding[],
): void {
  const lines = rawMarkdown.replace(/\r\n/g, "\n").split("\n");
  let idx = 0;

  if (lines[0]?.trim() === "---") {
    idx = 1;
    while (idx < lines.length && lines[idx]?.trim() !== "---") {
      idx += 1;
    }
    idx += 1;
  }

  let inFence = false;
  for (; idx < lines.length; idx += 1) {
    const line = lines[idx] ?? "";
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) {
      continue;
    }

    const prose = line
      .replace(/`[^`]*`/g, " ")
      .replace(/https?:\/\/[^\s)>]+/g, " ");
    const lineNo = idx + 1;

    for (const rule of BANNED_PUNCTUATION_PATTERNS) {
      if (rule.regex.test(prose)) {
        findings.push({
          instancePath: `${instancePathPrefix}/plain-writing`,
          message: `Line ${lineNo} uses banned punctuation ${rule.label} (see rules/global/plain-writing.md).`,
        });
      }
    }

    for (const rule of BANNED_WORD_PATTERNS) {
      if (rule.regex.test(prose)) {
        findings.push({
          instancePath: `${instancePathPrefix}/plain-writing`,
          message: `Line ${lineNo} uses banned filler word "${rule.label}" (see rules/global/plain-writing.md).`,
        });
      }
    }

    for (const rule of BANNED_PHRASE_PATTERNS) {
      if (rule.regex.test(prose)) {
        findings.push({
          instancePath: `${instancePathPrefix}/plain-writing`,
          message: `Line ${lineNo} uses banned filler phrase "${rule.label}" (see rules/global/plain-writing.md).`,
        });
      }
    }
  }
}
