# Changelog

All notable user-facing changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and releases adhere to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Plain-writing global rule ([`rules/global/plain-writing.md`](./rules/global/plain-writing.md)) and tracked copy audit index ([`docs/guide/UNSLOP-MAP.md`](./docs/guide/UNSLOP-MAP.md)).
- Per-phase atomic Conventional Commits in `/execute`, hook-safe phase slicing in `/plan`, default Pre-PR Review Gate (`⏸` before `/ship`), and a **Phase Commits** breakdown table in [`templates/PR.md`](./templates/PR.md) (`ADR-0017`).
- Standardized [`templates/CHANGELOG.md`](./templates/CHANGELOG.md) and mandatory `[Unreleased]` changelog updates in `/ship` (`ADR-0016`).
- Explicit opt-in Release Tagging Mode in `/ship` (`/ship release vX.Y.Z`) with annotated SemVer Git tags and a mandatory `⏸` confirmation gate before pushing tags (`ADR-0016`).
- Dedicated `pr-agent`, canonical [`templates/PR.md`](./templates/PR.md), and zero-script native `git`/`gh` PR & CI/review verification loop in `/ship` (`ADR-0014`).
- Hybrid external UI/UX source routing (`emilkowalski/apple-design`, `nextlevelbuilder/ui-ux-pro-max`, live Apple HIG Markdown) and mandatory interactive `DESIGN.md` Design Grill (`ADR-0015`).

### Changed

- Cleaned all active docs, principles, rules, agents, skills, templates, evals, and CLI help strings under `shut-up-shakespeare` plain-writing rules.
- Updated `scripts/lib/sync/index-sync.ts`, `context-resolver.ts`, and `context-archive.ts` to use hyphen separators (keeping legacy em-dash parser compatibility).
- Renamed `.github/README.md` to [`.github/AUTOMATION.md`](./.github/AUTOMATION.md) with a strict validator regression guard so GitHub renders root [`README.md`](./README.md) on the repository homepage (`ADR-0016`).
- Refreshed root [`README.md`](./README.md) submodule URL (`typescript-context-harness.git`) and delivery workflow documentation.
- Upgraded [`templates/DESIGN.md`](./templates/DESIGN.md) with UX Architecture & Page Composition Grammar, Navigation/Chrome/Footer Architecture, and Design Anti-Goals (`ADR-0015`).

### Fixed

- Aligned UI transition timing in [`rules/typescript/ui/frontend.md`](./rules/typescript/ui/frontend.md) to `<300ms` and updated template/ADR counts in [`docs/guide/architecture-and-relationships.md`](./docs/guide/architecture-and-relationships.md).
- Prevented `.github/README.md` from shadowing root [`README.md`](./README.md) on GitHub's repository homepage.
