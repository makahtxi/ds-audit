import type { FigmaNode } from "../types/figma.js";
import type { CheckResult, Violation } from "../types/checks.js";
import { toStatus } from "../scoring.js";

const REQUIRED_STATES = ["Default", "Hover", "Selected", "Disabled", "Focused"] as const;

const STATE_PROPERTY_NAMES = ["State", "state", "Status", "status", "Interaction", "interaction"];

export function runStateVariables(
  componentName: string,
  node: FigmaNode,
): CheckResult {
  const defs = node.componentPropertyDefinitions ?? {};
  const violations: Violation[] = [];

  const stateEntry = Object.entries(defs).find(
    ([key, def]) =>
      def.type === "VARIANT" &&
      STATE_PROPERTY_NAMES.some((n) => key.toLowerCase().startsWith(n.toLowerCase())),
  );

  if (!stateEntry) {
    violations.push({
      nodePath: componentName,
      property: "componentPropertyDefinitions",
      issue: 'No "State" variant property found on component set',
      expected: `A variant property named "State" with options: ${REQUIRED_STATES.join(", ")}`,
    });
    return { checkId: "state-variables", score: 0, status: "fail", violations };
  }

  const [propName, propDef] = stateEntry;
  const options = (propDef.variantOptions ?? []).map((v) => v.trim());

  for (const state of REQUIRED_STATES) {
    const found = options.some((o) => o.toLowerCase() === state.toLowerCase());
    if (!found) {
      violations.push({
        nodePath: componentName,
        property: propName,
        issue: `Missing variant: "${state}"`,
        expected: REQUIRED_STATES.join(", "),
      });
    }
  }

  const passing = REQUIRED_STATES.length - violations.length;
  const score = Math.round((passing / REQUIRED_STATES.length) * 100);

  return {
    checkId: "state-variables",
    score,
    status: toStatus(score),
    violations,
  };
}
