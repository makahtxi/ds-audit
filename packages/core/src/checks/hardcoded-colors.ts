import type { FigmaNode, Paint } from "../types/figma.js";
import type { CheckResult, Violation } from "../types/checks.js";
import { toStatus } from "../scoring.js";

function isTransparent(paint: Paint): boolean {
  return (paint.opacity ?? 1) === 0 || (paint.color?.a ?? 1) === 0;
}

function collectPaintViolations(
  node: FigmaNode,
  path: string,
  violations: Violation[],
): { checked: number } {
  let checked = 0;

  const paintFields: Array<{ field: "fills" | "strokes"; paints?: Paint[] }> = [
    { field: "fills", paints: node.fills },
    { field: "strokes", paints: node.strokes },
  ];

  for (const { field, paints } of paintFields) {
    if (!paints) continue;
    for (let i = 0; i < paints.length; i++) {
      const paint = paints[i];
      if (paint.type === "IMAGE" || paint.type === "EMOJI") continue;
      if (isTransparent(paint)) continue;

      checked++;
      const isBound =
        node.boundVariables?.[field] !== undefined ||
        node.styles?.[field] !== undefined ||
        paint.boundVariables?.["color"] !== undefined;

      if (!isBound) {
        const hex = paint.color
          ? `#${[paint.color.r, paint.color.g, paint.color.b]
              .map((v) => Math.round(v * 255).toString(16).padStart(2, "0"))
              .join("")}`
          : "unknown";
        violations.push({
          nodePath: path,
          property: `${field}[${i}]`,
          issue: "Hard-coded color value",
          rawValue: hex,
          expected: "A bound color variable or style",
        });
      }
    }
  }

  return { checked };
}

function walk(
  node: FigmaNode,
  path: string,
  violations: Violation[],
): number {
  let total = 0;
  const { checked } = collectPaintViolations(node, path, violations);
  total += checked;

  for (const child of node.children ?? []) {
    total += walk(child, `${path} > ${child.name}`, violations);
  }
  return total;
}

export function runHardcodedColors(
  componentName: string,
  node: FigmaNode,
): CheckResult {
  const violations: Violation[] = [];
  const total = walk(node, componentName, violations);
  const passing = total - violations.length;
  const score = total === 0 ? 100 : Math.round((passing / total) * 100);

  return {
    checkId: "hardcoded-colors",
    score,
    status: toStatus(score),
    violations,
  };
}
