import type { FigmaNode, FigmaVariable } from "../types/figma.js";
import type { CheckResult } from "../types/checks.js";
import { runHardcodedColors } from "./hardcoded-colors.js";
import { runHardcodedSpacing } from "./hardcoded-spacing.js";
import { runHardcodedTextStyles } from "./hardcoded-text-styles.js";
import { runNoPrimitiveTokens } from "./no-primitive-tokens.js";
import { runStateVariables } from "./state-variables.js";

export interface CheckContext {
  componentName: string;
  node: FigmaNode;
  variables: Record<string, FigmaVariable>;
}

export function runAllChecks(ctx: CheckContext): CheckResult[] {
  return [
    runHardcodedColors(ctx.componentName, ctx.node),
    runHardcodedSpacing(ctx.componentName, ctx.node),
    runHardcodedTextStyles(ctx.componentName, ctx.node),
    runNoPrimitiveTokens(ctx.componentName, ctx.node, ctx.variables),
    runStateVariables(ctx.componentName, ctx.node),
  ];
}
