import type { CheckId, CheckStatus } from "./checks.js";

export interface ComponentSummary {
  name: string;
  score: number;
  status: CheckStatus;
  jsonPath: string;
  passedChecks: number;
  totalChecks: number;
}

export interface AuditMeta {
  figmaFileKey: string;
  figmaFileName: string;
  auditedAt: string;
  checksRun: CheckId[];
}

export interface AuditResult {
  meta: AuditMeta;
  totalScore: number;
  status: CheckStatus;
  components: ComponentSummary[];
}
