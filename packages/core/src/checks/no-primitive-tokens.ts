import type { FigmaNode, FigmaVariable } from "../types/figma.js";
import type { CheckResult, Violation } from "../types/checks.js";
import { toStatus } from "../scoring.js";

function isPrimitive(name: string): boolean {
  const segments = name.split("/").filter(Boolean);
  return segments.length <= 1;
}

function walkBoundIds(node: FigmaNode, path: string): Array<{ id: string; path: string; property: string }> {
  const result: Array<{ id: string; path: string; property: string }> = [];
  const bv = node.boundVariables ?? {};

  for (const [prop, value] of Object.entries(bv)) {
    if (Array.isArray(value)) {
      for (const item of value) result.push({ id: item.id, path, property: prop });
    } else {
      result.push({ id: (value as { id: string }).id, path, property: prop });
    }
  }

  for (const child of node.children ?? []) {
    result.push(...walkBoundIds(child, `${path} > ${child.name}`));
  }
  return result;
}

export function runNoPrimitiveTokens(
  componentName: string,
  node: FigmaNode,
  variables: Record<string, FigmaVariable>,
): CheckResult {
  const bindings = walkBoundIds(node, componentName);
  const violations: Violation[] = [];

  for (const binding of bindings) {
    const variable = variables[binding.id];
    if (!variable) continue;

    if (isPrimitive(variable.name)) {
      violations.push({
        nodePath: binding.path,
        property: binding.property,
        issue: `Primitive token used: "${variable.name}"`,
        rawValue: variable.name,
        expected: "A semantic token with a namespaced path (e.g. color/primary)",
      });
    }
  }

  const total = bindings.filter((b) => variables[b.id]).length;
  const passing = total - violations.length;
  const score = total === 0 ? 100 : Math.round((passing / total) * 100);

  return {
    checkId: "no-primitive-tokens",
    score,
    status: toStatus(score),
    violations,
  };
}
