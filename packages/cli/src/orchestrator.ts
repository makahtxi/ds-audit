import { writeFileSync, mkdirSync } from "fs";
import { join } from "path";
import type {
  FigmaVariable,
  CheckResult,
  CheckId,
  ComponentAuditResult,
  AuditResult,
} from "@ds-audit/core";
import {
  runAllChecks,
  scoreComponent,
  scoreFile,
  toStatus,
  CHECK_WEIGHTS,
  ComponentAuditResultSchema,
  AuditResultSchema,
} from "@ds-audit/core";
import { FigmaClient, findComponentSets } from "./figma-client.js";

const CHECK_IDS = Object.keys(CHECK_WEIGHTS) as CheckId[];
const BATCH_SIZE = 15;

export interface AuditOptions {
  figmaFileKey: string;
  figmaToken: string;
  outputDir: string;
  maxComponents?: number;
}

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

export async function runAudit(options: AuditOptions): Promise<AuditResult> {
  const client = new FigmaClient(options.figmaToken);
  const outputDir = options.outputDir;
  const componentsDir = join(outputDir, "components");
  mkdirSync(componentsDir, { recursive: true });

  console.log("Fetching file structure...");
  const file = await client.getFile(options.figmaFileKey);
  const allSets = findComponentSets(file.document);
  const max = options.maxComponents ?? allSets.length;
  const sets = allSets.slice(0, max);
  console.log(
    `Found ${allSets.length} component sets${max < allSets.length ? `, auditing first ${max}` : ""}.`,
  );

  console.log("Fetching variables...");
  let variables: Record<string, FigmaVariable> = {};
  try {
    variables = await client.getLocalVariables(options.figmaFileKey);
  } catch {
    console.warn("  Could not fetch variables (may require a paid Figma plan). Skipping primitive-token check enrichment.");
  }

  const results: ComponentAuditResult[] = [];

  for (let i = 0; i < sets.length; i += BATCH_SIZE) {
    const batch = sets.slice(i, i + BATCH_SIZE);
    const nodeIds = batch.map((s) => s.id);

    console.log(
      `Fetching components ${i + 1}–${Math.min(i + BATCH_SIZE, sets.length)} of ${sets.length}...`,
    );
    const nodes = await client.getFileNodes(options.figmaFileKey, nodeIds);

    for (const cs of batch) {
      const node = nodes[cs.id];
      if (!node) {
        console.warn(`  Skipped ${cs.name} (node data unavailable)`);
        continue;
      }

      const checkResults = runAllChecks({
        componentName: cs.name,
        node,
        variables,
      });

      const checks: Record<CheckId, CheckResult> = {} as Record<CheckId, CheckResult>;
      for (const r of checkResults) checks[r.checkId] = r;

      const score = scoreComponent(checkResults);
      const result: ComponentAuditResult = {
        componentName: cs.name,
        score,
        status: toStatus(score),
        checks,
      };

      const parsed = ComponentAuditResultSchema.parse(result);
      results.push(parsed);

      const slug = toSlug(cs.name);
      writeFileSync(join(componentsDir, `${slug}.json`), JSON.stringify(parsed, null, 2));
    }
  }

  const totalScore = scoreFile(results);
  const auditResult: AuditResult = {
    meta: {
      figmaFileKey: options.figmaFileKey,
      figmaFileName: file.name,
      auditedAt: new Date().toISOString(),
      checksRun: CHECK_IDS,
    },
    totalScore,
    status: toStatus(totalScore),
    components: results.map((c) => {
      const slug = toSlug(c.componentName);
      const passed = Object.values(c.checks).filter((r) => r.status === "pass").length;
      return {
        name: c.componentName,
        score: c.score,
        status: c.status,
        jsonPath: `components/${slug}.json`,
        passedChecks: passed,
        totalChecks: CHECK_IDS.length,
      };
    }),
  };

  const validated = AuditResultSchema.parse(auditResult);
  writeFileSync(join(outputDir, "audit.json"), JSON.stringify(validated, null, 2));

  return validated;
}
