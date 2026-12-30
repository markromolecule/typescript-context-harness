import { readFile } from "node:fs/promises";
import path from "node:path";

import { pathExists, toPosix, toPosixRelative } from "../utils/fs.ts";

export type RuleFindingSeverity = "error" | "warning";

export type StaticTsRuleId =
  | "no-explicit-any"
  | "no-ts-ignore"
  | "no-empty-catch"
  | "no-packages-importing-apps"
  | "no-route-importing-db"
  | "no-hardcoded-secret"
  | "no-focused-or-skipped-test"
  | "no-error-stack-leak"
  | "invalid-rule-allow"
  | "no-double-cast"
  | "no-console-log"
  | "no-flaky-sleep";

export interface StaticRuleFinding {
  readonly ruleId: StaticTsRuleId;
  readonly severity: RuleFindingSeverity;
  readonly filePath: string;
  readonly line: number;
  readonly message: string;
  readonly ruleRef: string;
}

export interface StaticRuleCheckResult {
  readonly checkedFiles: readonly string[];
  readonly passed: boolean;
  readonly errors: readonly StaticRuleFinding[];
  readonly warnings: readonly StaticRuleFinding[];
}

export interface CheckTypeScriptRulesOptions {
  readonly cwd: string;
  readonly files: readonly string[];
  readonly strict?: boolean | undefined;
}

interface CommentToken {
  readonly line: number;
  readonly endLine: number;
  readonly text: string;
}

interface MaskedSource {
  readonly masked: string;
  readonly comments: readonly CommentToken[];
}

const TS_FILE_PATTERN = /\.[cm]?tsx?$/i;
const TEST_FILE_PATTERN = /\.(?:test|spec)\.[cm]?tsx?$/i;
const E2E_PATH_PATTERN = /(?:^|\/)(?:e2e|playwright|selenium)\//i;
const ROUTE_OR_CONTROLLER_PATTERNS: readonly RegExp[] = [
  /(?:^|\/)(?:routes|controllers)\//i,
  /\.(?:route|routes|controller)\.[cm]?tsx?$/i,
];
const PACKAGES_PATH_PATTERN = /(?:^|\/)packages\//i;
const SCRIPTS_CLI_PATH_PATTERN = /(?:^|\/)scripts\//i;

const KNOWN_ALLOWABLE_RULES = new Set<string>([
  "no-explicit-any",
  "no-ts-ignore",
  "no-empty-catch",
  "no-packages-importing-apps",
  "no-route-importing-db",
  "no-hardcoded-secret",
  "no-focused-or-skipped-test",
  "no-error-stack-leak",
  "no-double-cast",
  "no-console-log",
  "no-flaky-sleep",
]);

const EXPLICIT_ANY_PATTERN =
  /(?:\bas\s+any\b|:\s*any\b|\bany\s*\[\s*\]|<\s*any\s*>|,\s*any\s*>|\bArray\s*<\s*any\s*>)/;
const DOUBLE_CAST_PATTERN = /\bas\s+unknown\s+as\b/;
const CONSOLE_LOG_PATTERN = /\bconsole\.log\s*\(/;
const FOCUSED_OR_SKIPPED_TEST_PATTERNS: readonly RegExp[] = [
  /\b(?:test|it|describe)\.(?:only|skip)\s*\(/,
  /\b(?:fit|fdescribe|xit|xdescribe|xtest)\s*\(/,
];
const ERROR_STACK_LEAK_PATTERNS: readonly RegExp[] = [
  /\b(?:res|reply|response)\.(?:json|send)\s*\([^)]*\.\s*stack\b/,
  /\b(?:res|reply|response)\.(?:status|code)\s*\([^)]*\)\s*\.(?:json|send)\s*\([^)]*\.\s*stack\b/,
  /\b(?:Response|NextResponse)\.json\s*\([^)]*\.\s*stack\b/,
  /\bc\.json\s*\([^)]*\.\s*stack\b/,
];
const FLAKY_SLEEP_PATTERNS: readonly RegExp[] = [
  /\bwaitForTimeout\s*\(/,
  /\bdriver\.sleep\s*\(/,
  /\bnew\s+Promise\s*\([^)]*\bsetTimeout\b/,
];
const IMPORT_SPECIFIER_PATTERN =
  /(?:from\s+|import\s*\(\s*|require\s*\(\s*)["']([^"']+)["']/g;
const APPS_IMPORT_PATTERNS: readonly RegExp[] = [
  /(?:^|\/)apps\//i,
  /^@apps\//i,
];
const DB_IMPORT_PATTERNS: readonly RegExp[] = [
  /^(?:@prisma\/client|kysely|drizzle-orm)(?:\/|$)/i,
  /(?:^|\/)(?:prisma|db)(?:\/|$)/i,
  /\.repository(?:\.[cm]?[jt]s)?$/i,
];

const SECRET_PATTERNS: readonly RegExp[] = [
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bgh[pousr]_[A-Za-z0-9_]{30,}\b/,
  /\bsk-(?:live|proj|test)-?[A-Za-z0-9]{20,}\b/,
  /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,
];

const REGEX_PRECEDING_KEYWORDS = new Set([
  "return",
  "throw",
  "case",
  "in",
  "of",
  "typeof",
  "void",
  "delete",
  "new",
  "await",
  "yield",
]);

function canStartRegexLiteral(maskedChars: readonly string[]): boolean {
  let idx = maskedChars.length - 1;
  while (idx >= 0 && /\s/.test(maskedChars[idx] ?? "")) {
    idx -= 1;
  }
  if (idx < 0) {
    return true;
  }
  const ch = maskedChars[idx] ?? "";
  if (/[({[,;:?=!&|+\-*^~<>%]/.test(ch)) {
    return true;
  }
  if (/[a-zA-Z0-9_$]/.test(ch)) {
    let start = idx;
    while (start > 0 && /[a-zA-Z0-9_$]/.test(maskedChars[start - 1] ?? "")) {
      start -= 1;
    }
    const word = maskedChars.slice(start, idx + 1).join("");
    return REGEX_PRECEDING_KEYWORDS.has(word);
  }
  return false;
}

/**
 * Replaces comments, string literals, template text, and regex bodies with
 * spaces while preserving newlines and capturing comments for directive checks.
 */
export function maskStringsAndComments(source: string): MaskedSource {
  const normalized = source.replace(/\r\n/g, "\n");
  const out: string[] = [];
  const comments: CommentToken[] = [];
  const templateBraceDepths: number[] = [];
  let line = 1;
  let i = 0;

  while (i < normalized.length) {
    const ch = normalized[i] ?? "";
    const next = normalized[i + 1] ?? "";

    // Single-line comment
    if (ch === "/" && next === "/") {
      const startLine = line;
      let j = i + 2;
      while (j < normalized.length && normalized[j] !== "\n") {
        j += 1;
      }
      comments.push({
        line: startLine,
        endLine: startLine,
        text: normalized.slice(i + 2, j),
      });
      for (let k = i; k < j; k += 1) {
        out.push(" ");
      }
      i = j;
      continue;
    }

    // Multi-line block comment
    if (ch === "/" && next === "*") {
      const startLine = line;
      let j = i + 2;
      out.push(" ", " ");
      while (
        j < normalized.length &&
        !(normalized[j] === "*" && normalized[j + 1] === "/")
      ) {
        if (normalized[j] === "\n") {
          line += 1;
          out.push("\n");
        } else {
          out.push(" ");
        }
        j += 1;
      }
      const endLine = line;
      comments.push({
        line: startLine,
        endLine,
        text: normalized.slice(i + 2, j),
      });
      if (j + 1 < normalized.length) {
        out.push(" ", " ");
        i = j + 2;
      } else {
        i = j;
      }
      continue;
    }

    // Single- or double-quoted string literal
    if (ch === "'" || ch === '"') {
      const quote = ch;
      out.push(quote);
      i += 1;
      while (i < normalized.length) {
        const cur = normalized[i] ?? "";
        if (cur === "\\") {
          out.push(" ");
          i += 1;
          if (i < normalized.length) {
            if (normalized[i] === "\n") {
              line += 1;
              out.push("\n");
            } else {
              out.push(" ");
            }
            i += 1;
          }
          continue;
        }
        if (cur === quote) {
          out.push(quote);
          i += 1;
          break;
        }
        if (cur === "\n") {
          line += 1;
          out.push("\n");
        } else {
          out.push(" ");
        }
        i += 1;
      }
      continue;
    }

    // Template literal start or resume after `${...}` closing brace
    const resumeTemplate =
      ch === "}" &&
      templateBraceDepths.length > 0 &&
      templateBraceDepths[templateBraceDepths.length - 1] === 0;
    if (ch === "`" || resumeTemplate) {
      if (resumeTemplate) {
        templateBraceDepths.pop();
        out.push("}");
      } else {
        out.push("`");
      }
      i += 1;
      while (i < normalized.length) {
        const cur = normalized[i] ?? "";
        const peek = normalized[i + 1] ?? "";
        if (cur === "\\") {
          out.push(" ");
          i += 1;
          if (i < normalized.length) {
            if (normalized[i] === "\n") {
              line += 1;
              out.push("\n");
            } else {
              out.push(" ");
            }
            i += 1;
          }
          continue;
        }
        if (cur === "$" && peek === "{") {
          templateBraceDepths.push(0);
          out.push("$", "{");
          i += 2;
          break;
        }
        if (cur === "`") {
          out.push("`");
          i += 1;
          break;
        }
        if (cur === "\n") {
          line += 1;
          out.push("\n");
        } else {
          out.push(" ");
        }
        i += 1;
      }
      continue;
    }

    // Track nested braces inside template `${...}` expressions
    if (templateBraceDepths.length > 0) {
      const topIdx = templateBraceDepths.length - 1;
      const depth = templateBraceDepths[topIdx] ?? 0;
      if (ch === "{") {
        templateBraceDepths[topIdx] = depth + 1;
      } else if (ch === "}" && depth > 0) {
        templateBraceDepths[topIdx] = depth - 1;
      }
    }

    // Regex literal
    if (
      ch === "/" &&
      next !== "/" &&
      next !== "*" &&
      canStartRegexLiteral(out)
    ) {
      out.push("/");
      i += 1;
      let inCharClass = false;
      while (i < normalized.length) {
        const cur = normalized[i] ?? "";
        if (cur === "\\") {
          out.push(" ");
          i += 1;
          if (i < normalized.length && normalized[i] !== "\n") {
            out.push(" ");
            i += 1;
          }
          continue;
        }
        if (cur === "[") {
          inCharClass = true;
          out.push(" ");
          i += 1;
          continue;
        }
        if (cur === "]" && inCharClass) {
          inCharClass = false;
          out.push(" ");
          i += 1;
          continue;
        }
        if (cur === "/" && !inCharClass) {
          out.push("/");
          i += 1;
          break;
        }
        if (cur === "\n") {
          line += 1;
          out.push("\n");
          i += 1;
          break;
        }
        out.push(" ");
        i += 1;
      }
      continue;
    }

    if (ch === "\n") {
      line += 1;
    }
    out.push(ch);
    i += 1;
  }

  return { masked: out.join(""), comments };
}

function parseAllowDirectives(
  comments: readonly CommentToken[],
  filePath: string,
  errors: StaticRuleFinding[],
): Map<number, Set<string>> {
  const allowedByLine = new Map<number, Set<string>>();

  const allowLine = (targetLine: number, ruleId: string): void => {
    const existing = allowedByLine.get(targetLine);
    if (existing !== undefined) {
      existing.add(ruleId);
    } else {
      allowedByLine.set(targetLine, new Set([ruleId]));
    }
  };

  for (const comment of comments) {
    const match = /\brule-allow:([a-z0-9-]+)(.*)/i.exec(comment.text);
    if (match === null) {
      continue;
    }
    const ruleId = (match[1] ?? "").toLowerCase();
    const reason = (match[2] ?? "").trim();

    if (!KNOWN_ALLOWABLE_RULES.has(ruleId)) {
      errors.push({
        ruleId: "invalid-rule-allow",
        severity: "error",
        filePath,
        line: comment.line,
        message: `Unknown rule-allow id "${ruleId}".`,
        ruleRef: "rules/typescript/common/type-safety.md",
      });
      continue;
    }

    if (reason.length < 3) {
      errors.push({
        ruleId: "invalid-rule-allow",
        severity: "error",
        filePath,
        line: comment.line,
        message: `rule-allow:${ruleId} requires a non-empty reason (e.g. // rule-allow:${ruleId} boundary cast).`,
        ruleRef: "rules/typescript/common/type-safety.md",
      });
      continue;
    }

    allowLine(comment.line, ruleId);
    allowLine(comment.endLine + 1, ruleId);
  }

  return allowedByLine;
}

function lineNumberAt(text: string, offset: number): number {
  let line = 1;
  for (let i = 0; i < offset && i < text.length; i += 1) {
    if (text[i] === "\n") {
      line += 1;
    }
  }
  return line;
}

/**
 * Audits one TypeScript source file against high-signal `rules/typescript/`
 * constraints and heuristic warnings.
 */
export function checkTypeScriptSource(
  filePath: string,
  source: string,
): {
  readonly errors: readonly StaticRuleFinding[];
  readonly warnings: readonly StaticRuleFinding[];
} {
  const normalizedPath = toPosix(filePath);
  const normalizedSource = source.replace(/\r\n/g, "\n");
  const { masked, comments } = maskStringsAndComments(normalizedSource);
  const errors: StaticRuleFinding[] = [];
  const warnings: StaticRuleFinding[] = [];
  const allowedByLine = parseAllowDirectives(comments, normalizedPath, errors);

  const isAllowed = (line: number, ruleId: StaticTsRuleId): boolean =>
    allowedByLine.get(line)?.has(ruleId) ?? false;

  const pushFinding = (finding: StaticRuleFinding): void => {
    if (isAllowed(finding.line, finding.ruleId)) {
      return;
    }
    if (finding.severity === "error") {
      errors.push(finding);
    } else {
      warnings.push(finding);
    }
  };

  // 1. Comment directives (matching TypeScript's leading-directive syntax)
  for (const comment of comments) {
    if (/^\s*@ts-(?:ignore|nocheck)\b/.test(comment.text)) {
      pushFinding({
        ruleId: "no-ts-ignore",
        severity: "error",
        filePath: normalizedPath,
        line: comment.line,
        message:
          "Do not silence TypeScript errors with @ts-ignore or @ts-nocheck.",
        ruleRef: "rules/typescript/common/type-safety.md",
      });
    }
  }

  // 2. Empty catch blocks (raw source so commented catch blocks stay valid)
  const emptyCatchRegex = /\bcatch(?:\s*\([^)]*\))?\s*\{\s*\}/g;
  for (const match of normalizedSource.matchAll(emptyCatchRegex)) {
    const offset = match.index ?? 0;
    const maskedSlice = masked.slice(offset, offset + match[0].length);
    if (!/\bcatch\b/.test(maskedSlice)) {
      continue;
    }
    pushFinding({
      ruleId: "no-empty-catch",
      severity: "error",
      filePath: normalizedPath,
      line: lineNumberAt(normalizedSource, offset),
      message:
        "Empty catch block swallows errors silently; handle, rethrow, or explain why.",
      ruleRef: "rules/typescript/common/error-handling.md",
    });
  }

  const rawLines = normalizedSource.split("\n");
  const maskedLines = masked.split("\n");
  const isTestFile = TEST_FILE_PATTERN.test(normalizedPath);
  const isE2eFile = E2E_PATH_PATTERN.test(normalizedPath);
  const isCliScript =
    SCRIPTS_CLI_PATH_PATTERN.test(normalizedPath) ||
    (rawLines[0] ?? "").startsWith("#!");
  const isPackageFile = PACKAGES_PATH_PATTERN.test(normalizedPath);
  const isRouteOrController =
    !isTestFile &&
    ROUTE_OR_CONTROLLER_PATTERNS.some((pattern) =>
      pattern.test(normalizedPath),
    );

  for (let idx = 0; idx < maskedLines.length; idx += 1) {
    const lineNo = idx + 1;
    const maskedLine = maskedLines[idx] ?? "";
    const rawLine = rawLines[idx] ?? "";

    // 3. Explicit `any`
    if (EXPLICIT_ANY_PATTERN.test(maskedLine)) {
      pushFinding({
        ruleId: "no-explicit-any",
        severity: "error",
        filePath: normalizedPath,
        line: lineNo,
        message: "Explicit `any` is banned; use `unknown` and narrow safely.",
        ruleRef: "rules/typescript/common/type-safety.md",
      });
    }

    // 4. Hardcoded secret token patterns
    if (SECRET_PATTERNS.some((pattern) => pattern.test(rawLine))) {
      pushFinding({
        ruleId: "no-hardcoded-secret",
        severity: "error",
        filePath: normalizedPath,
        line: lineNo,
        message:
          "Hardcoded credential or private key pattern detected; load secrets from env.",
        ruleRef: "rules/typescript/common/security-and-auth.md",
      });
    }

    // 5. Boundary import checks (check imports only when line has real import/require in masked code)
    if (
      (isPackageFile || isRouteOrController) &&
      /\b(?:import|require)\b/.test(maskedLine)
    ) {
      for (const impMatch of rawLine.matchAll(IMPORT_SPECIFIER_PATTERN)) {
        const specifier = impMatch[1] ?? "";
        if (
          isPackageFile &&
          APPS_IMPORT_PATTERNS.some((pattern) => pattern.test(specifier))
        ) {
          pushFinding({
            ruleId: "no-packages-importing-apps",
            severity: "error",
            filePath: normalizedPath,
            line: lineNo,
            message: `Package code must not import from apps ("${specifier}").`,
            ruleRef: "rules/typescript/common/monorepo-turborepo.md",
          });
        }
        if (
          isRouteOrController &&
          DB_IMPORT_PATTERNS.some((pattern) => pattern.test(specifier))
        ) {
          pushFinding({
            ruleId: "no-route-importing-db",
            severity: "error",
            filePath: normalizedPath,
            line: lineNo,
            message: `Route/controller must not import database/repository directly ("${specifier}").`,
            ruleRef: "rules/typescript/api/controllers-and-routes.md",
          });
        }
      }
    }

    // 6. Test integrity & production error-leak checks
    if (
      (isTestFile || isE2eFile) &&
      FOCUSED_OR_SKIPPED_TEST_PATTERNS.some((pattern) =>
        pattern.test(maskedLine),
      )
    ) {
      pushFinding({
        ruleId: "no-focused-or-skipped-test",
        severity: "error",
        filePath: normalizedPath,
        line: lineNo,
        message:
          "Do not commit focused (.only) or skipped (.skip) tests; fix the root cause instead.",
        ruleRef: "rules/typescript/api/testing.md",
      });
    }

    if (
      !isTestFile &&
      !isCliScript &&
      ERROR_STACK_LEAK_PATTERNS.some((pattern) => pattern.test(maskedLine))
    ) {
      pushFinding({
        ruleId: "no-error-stack-leak",
        severity: "error",
        filePath: normalizedPath,
        line: lineNo,
        message:
          "Do not serialize error stack traces into HTTP responses; map typed safe errors.",
        ruleRef: "rules/typescript/common/error-handling.md",
      });
    }

    // 7. Heuristic warnings
    if (DOUBLE_CAST_PATTERN.test(maskedLine)) {
      pushFinding({
        ruleId: "no-double-cast",
        severity: "warning",
        filePath: normalizedPath,
        line: lineNo,
        message:
          "Avoid double cast (`as unknown as ...`); narrow with a runtime guard instead.",
        ruleRef: "rules/typescript/common/type-safety.md",
      });
    }

    if (!isTestFile && !isCliScript && CONSOLE_LOG_PATTERN.test(maskedLine)) {
      pushFinding({
        ruleId: "no-console-log",
        severity: "warning",
        filePath: normalizedPath,
        line: lineNo,
        message:
          "Avoid console.log in application modules; use the structured logger.",
        ruleRef: "rules/typescript/common/observability-and-logging.md",
      });
    }

    if (
      (isTestFile || isE2eFile) &&
      FLAKY_SLEEP_PATTERNS.some((pattern) => pattern.test(maskedLine))
    ) {
      pushFinding({
        ruleId: "no-flaky-sleep",
        severity: "warning",
        filePath: normalizedPath,
        line: lineNo,
        message:
          "Avoid fixed sleep waits (waitForTimeout/driver.sleep); await deterministic state or assertions.",
        ruleRef: "rules/typescript/ui/testing-ui.md",
      });
    }
  }

  return { errors, warnings };
}

/**
 * Runs static TypeScript rule checks across all existing `.ts`/`.tsx` files in
 * `options.files`.
 */
export async function checkTypeScriptRules(
  options: CheckTypeScriptRulesOptions,
): Promise<StaticRuleCheckResult> {
  const strict = options.strict ?? false;
  const checkedFiles: string[] = [];
  const errors: StaticRuleFinding[] = [];
  const warnings: StaticRuleFinding[] = [];

  const uniqueFiles = [
    ...new Set(
      options.files
        .map((file) => toPosix(file.trim()))
        .filter((file) => file.length > 0 && TS_FILE_PATTERN.test(file)),
    ),
  ].sort();

  const fileReads = await Promise.all(
    uniqueFiles.map(async (file) => {
      const fullPath = path.resolve(options.cwd, file);
      if (!(await pathExists(fullPath))) {
        return undefined;
      }
      const raw = await readFile(fullPath, "utf8");
      const relPath = toPosixRelative(options.cwd, fullPath);
      return { relPath, raw };
    }),
  );

  for (const item of fileReads) {
    if (item === undefined) {
      continue;
    }
    checkedFiles.push(item.relPath);
    const result = checkTypeScriptSource(item.relPath, item.raw);
    errors.push(...result.errors);
    if (strict) {
      for (const warn of result.warnings) {
        errors.push({ ...warn, severity: "error" });
      }
    } else {
      warnings.push(...result.warnings);
    }
  }

  return {
    checkedFiles,
    passed: errors.length === 0,
    errors,
    warnings,
  };
}

export function formatRuleCheckCompact(result: StaticRuleCheckResult): string {
  if (result.passed && result.warnings.length === 0) {
    return `PASS [check-rules] (${result.checkedFiles.length} file(s))`;
  }

  const lines: string[] = [
    result.passed
      ? `PASS [check-rules] (${result.checkedFiles.length} file(s), ${result.warnings.length} warning(s))`
      : `FAIL [check-rules] (${result.errors.length} error(s), ${result.warnings.length} warning(s))`,
  ];

  for (const err of result.errors) {
    lines.push(
      `  ✗ ${err.filePath}:${err.line} [${err.ruleId}] ${err.message} (${err.ruleRef})`,
    );
  }
  for (const warn of result.warnings) {
    lines.push(
      `  ! ${warn.filePath}:${warn.line} [${warn.ruleId}] ${warn.message} (${warn.ruleRef})`,
    );
  }

  return lines.join("\n");
}
