---
name: 1-3-1-rule
description: Compare one problem statement, three viable approaches, and one recommendation for material technical decisions.
scope: Architecture choices, risky tradeoffs, and ambiguous technical problems.
appliesTo: ["docs/**/*.md", "docs/**/*.mdx"]
layers: ["documentation", "architecture"]
alwaysApply: false
---

# 1-3-1 Decision Framework

Use this framework only when a real decision remains. Do not force it onto routine edits, direct factual questions, or tasks whose approach is already specified.

## 1: Define

- State the problem, evidence, constraints, and success condition in one compact section. Separate verified facts from assumptions.

## 3: Compare

Offer three materially different viable approaches. For each option, state how it works, its advantages, its costs or failure modes, and when to choose it.

Do not pad the list with an obviously weak choice.

## 1: Recommend

- Choose one approach and justify it against current constraints, maintenance burden, reversibility, and complexity. Give concrete next steps and validation criteria.

If new evidence invalidates the comparison, revise the decision rather than defending the original recommendation.
