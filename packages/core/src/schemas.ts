import { z } from "zod";

const CheckStatus = z.enum(["pass", "partial", "fail"]);
const CheckId = z.enum([
  "hardcoded-colors",
  "hardcoded-spacing",
  "hardcoded-text-styles",
  "no-primitive-tokens",
  "state-variables",
]);

const ViolationSchema = z.object({
  nodePath: z.string(),
  property: z.string(),
  issue: z.string(),
  rawValue: z.string().optional(),
  expected: z.string().optional(),
});

export const CheckResultSchema = z.object({
  checkId: CheckId,
  score: z.number().min(0).max(100),
  status: CheckStatus,
  violations: z.array(ViolationSchema),
});

export const ComponentAuditResultSchema = z.object({
  componentName: z.string(),
  score: z.number().min(0).max(100),
  status: CheckStatus,
  checks: z.object({
    "hardcoded-colors": CheckResultSchema,
    "hardcoded-spacing": CheckResultSchema,
    "hardcoded-text-styles": CheckResultSchema,
    "no-primitive-tokens": CheckResultSchema,
    "state-variables": CheckResultSchema,
  }),
});

export const ComponentSummarySchema = z.object({
  name: z.string(),
  score: z.number().min(0).max(100),
  status: CheckStatus,
  jsonPath: z.string(),
  passedChecks: z.number(),
  totalChecks: z.number(),
});

export const AuditResultSchema = z.object({
  meta: z.object({
    figmaFileKey: z.string(),
    figmaFileName: z.string(),
    auditedAt: z.string(),
    checksRun: z.array(CheckId),
  }),
  totalScore: z.number().min(0).max(100),
  status: CheckStatus,
  components: z.array(ComponentSummarySchema),
});
