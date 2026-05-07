import type { FigmaNode, TextStyle } from "../types/figma.js";
import type { CheckResult, Violation } from "../types/checks.js";
import { toStatus } from "../scoring.js";

const REQUIRED_BOUND_FIELDS = ["fontSize", "fontFamily", "fontStyle"] as const;

function isLineHeightOk(style: TextStyle): boolean {
  return style.lineHeightUnit === "INTRINSIC_%" || style.lineHeightPx === undefined;
}

function isLetterSpacingOk(style: TextStyle): boolean {
  return !style.letterSpacing || style.letterSpacing === 0;
}

function collectTextViolations(
  node: FigmaNode,
  path: string,
  violations: Violation[],
): number {
  if (node.type !== "TEXT" || !node.style) return 0;

  const style = node.style;
  const bound = node.boundVariables ?? {};
  let checked = 0;

  for (const field of REQUIRED_BOUND_FIELDS) {
    const value = style[field as keyof TextStyle];
    if (value === undefined) continue;

    checked++;
    const isBound = bound[field] !== undefined || node.styles?.["text"] !== undefined;
    if (!isBound) {
      violations.push({
        nodePath: path,
        property: field,
        issue: "Hard-coded text style property",
        rawValue: String(value),
        expected: "A bound text style or typography variable",
      });
    }
  }

  if (
    style.lineHeightPx !== undefined &&
    !isLineHeightOk(style) &&
    bound["lineHeight"] === undefined &&
    node.styles?.["text"] === undefined
  ) {
    checked++;
    violations.push({
      nodePath: path,
      property: "lineHeight",
      issue: "Hard-coded line-height (use Auto or a bound variable)",
      rawValue: `${style.lineHeightPx}px`,
      expected: "Auto or a bound variable",
    });
  }

  if (
    style.letterSpacing !== undefined &&
    !isLetterSpacingOk(style) &&
    bound["letterSpacing"] === undefined &&
    node.styles?.["text"] === undefined
  ) {
    checked++;
    violations.push({
      nodePath: path,
      property: "letterSpacing",
      issue: "Hard-coded letter-spacing (use 0/Auto or a bound variable)",
      rawValue: `${style.letterSpacing}`,
      expected: "0 or a bound variable",
    });
  }

  return checked;
}

function walk(node: FigmaNode, path: string, violations: Violation[]): number {
  let total = collectTextViolations(node, path, violations);
  for (const child of node.children ?? []) {
    total += walk(child, `${path} > ${child.name}`, violations);
  }
  return total;
}

export function runHardcodedTextStyles(
  componentName: string,
  node: FigmaNode,
): CheckResult {
  const violations: Violation[] = [];
  const total = walk(node, componentName, violations);
  const passing = total - violations.length;
  const score = total === 0 ? 100 : Math.round((passing / total) * 100);

  return {
    checkId: "hardcoded-text-styles",
    score,
    status: toStatus(score),
    violations,
  };
}
