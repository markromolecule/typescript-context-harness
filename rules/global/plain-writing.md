---
name: plain-writing
description: Write plain, fact-based docs, UI copy, and code comments with zero em-dashes, AI filler, inflated words, or redundant prose.
scope: Markdown documentation, UI strings, templates, and code comments across repositories.
appliesTo: ["**/*.md", "**/*.mdx", "**/*.ts", "**/*.tsx"]
layers: ["documentation", "ui", "components"]
alwaysApply: false
tags: [writing, documentation, copy, anti-slop]
---

# Plain Writing

Write direct, verifiable text across Markdown docs, UI strings, and code comments. Cut AI filler, hype, and bloated phrasing.

## Punctuation & Word Bans

- **Ban em-dashes and hype punctuation:** Never use em-dashes (`—`), spaced en-dashes (`–`), double hyphens (`--`) in prose, or repeated `!`. Use periods, commas, colons, or parentheses.
- **Cut inflated words:** Replace `delve`, `elevate`, `empower`, `facilitate`, `harness`, `holistic`, `leverage`, `orchestrate`, `paradigm`, `powerful`, `robust`, `seamless`, `streamline`, `unlock`, `utilize`, and `world-class` with plain verbs (`use`, `run`, `check`, `fix`, `help`, `full`).
- **Cut AI filler phrases:** Remove `In this section`, `It is worth noting`, `In conclusion`, `in order to`, `allows you to easily`, `designed to help you`, and `Here we ...` comment narration.
- **Respect literal names:** Keep banned words only when they are exact URLs, package names, or proper nouns.

## Clarity & Deletion Rules

1. **Short sentences:** Keep prose sentences at or under 25 words in active voice.
2. **Deletion test:** Delete any intro, summary bullet, or comment that adds no concrete fact, constraint, or _why_.
3. **Trace every claim:** State exact flags, paths, limits, and exit codes verified in code or docs.
4. **No padded triads or generic endings:** Cut filler groups of three (`fast, reliable, and scalable`) and sign-offs (`Ready to get started?`).
5. **Comments explain why:** Delete comments that restate syntax (`// Increment counter`) or duplicate TypeScript types in JSDoc.

## Surface Scope

- **Markdown docs:** Start with what the tool or rule does, keep paragraphs to 1 to 3 lines, and prefer tables or runnable commands.
- **UI copy:** Fit tight slots (buttons 1 to 3 words, errors <= 20 words) without altering layout, CSS tokens, or `DESIGN.md` rules.
- **Audit tracking:** Track multi-file copy sweeps in `UNSLOP-MAP.md` (<= 60 lines) when auditing an entire repository.
