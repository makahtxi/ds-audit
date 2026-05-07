export type CheckId =
  | "hardcoded-colors"
  | "hardcoded-spacing"
  | "hardcoded-text-styles"
  | "no-primitive-tokens"
  | "state-variables";

export type CheckStatus = "pass" | "partial" | "fail";

export interface Violation {
  nodePath: string;
  property: string;
  issue: string;
  rawValue?: string;
  expected?: string;
}

export interface CheckResult {
  checkId: CheckId;
  score: number;
  status: CheckStatus;
  violations: Violation[];
}

export interface ComponentAuditResult {
  componentName: string;
  score: number;
  status: CheckStatus;
  checks: Record<CheckId, CheckResult>;
}
