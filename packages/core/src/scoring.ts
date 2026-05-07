import type { CheckId, CheckResult, CheckStatus, ComponentAuditResult } from "./types/checks.js";

export const CHECK_WEIGHTS: Record<CheckId, number> = {
  "hardcoded-colors": 0.25,
  "hardcoded-spacing": 0.15,
  "hardcoded-text-styles": 0.20,
  "no-primitive-tokens": 0.25,
  "state-variables": 0.15,
};

export function toStatus(score: number): CheckStatus {
  if (score >= 80) return "pass";
  if (score >= 50) return "partial";
  return "fail";
}

export function scoreComponent(results: CheckResult[]): number {
  if (results.length === 0) return 0;

  let weightedSum = 0;
  let totalWeight = 0;

  for (const result of results) {
    const weight = CHECK_WEIGHTS[result.checkId] ?? 0;
    weightedSum += result.score * weight;
    totalWeight += weight;
  }

  if (totalWeight === 0) return 0;
  return Math.round(weightedSum / totalWeight);
}

export function scoreFile(components: ComponentAuditResult[]): number {
  if (components.length === 0) return 0;
  const total = components.reduce((sum, c) => sum + c.score, 0);
  return Math.round(total / components.length);
}
