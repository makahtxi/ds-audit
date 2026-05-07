import type { FigmaNode } from "../types/figma.js";
import type { CheckResult, Violation } from "../types/checks.js";
import { toStatus } from "../scoring.js";

const SPACING_FIELDS = [
  "paddingLeft",
  "paddingRight",
  "paddingTop",
  "paddingBottom",
  "itemSpacing",
  "counterAxisSpacing",
] as const;

function collectSpacingViolations(
  node: FigmaNode,
  path: string,
  violations: Violation[],
): number {
  if (!node.layoutMode || node.layoutMode === "NONE") return 0;

  let checked = 0;

  for (const field of SPACING_FIELDS) {
    const value = node[field as keyof FigmaNode] as number | undefined;
    if (value === undefined || value === 0) continue;

    checked++;
    const isBound = node.boundVariables?.[field] !== undefined;
    if (!isBound) {
      violations.push({
        nodePath: path,
        property: field,
        issue: "Hard-coded spacing value",
        rawValue: String(value),
        expected: "A bound spacing variable",
      });
    }
  }

  return checked;
}

function walk(node: FigmaNode, path: string, violations: Violation[]): number {
  let total = collectSpacingViolations(node, path, violations);
  for (const child of node.children ?? []) {
    total += walk(child, `${path} > ${child.name}`, violations);
  }
  return total;
}

export function runHardcodedSpacing(
  componentName: string,
  node: FigmaNode,
): CheckResult {
  const violations: Violation[] = [];
  const total = walk(node, componentName, violations);
  const passing = total - violations.length;
  const score = total === 0 ? 100 : Math.round((passing / total) * 100);

  return {
    checkId: "hardcoded-spacing",
    score,
    status: toStatus(score),
    violations,
  };
}
