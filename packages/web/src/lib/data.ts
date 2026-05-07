import { readFileSync, existsSync } from "fs";
import { join } from "path";
import type { AuditResult } from "@ds-audit/core";
import type { ComponentAuditResult } from "@ds-audit/core";

// Output dir is relative to the repo root, not the web package
const OUTPUT_DIR = join(process.cwd(), "../../output");

export function getAuditResult(): AuditResult | null {
  const path = join(OUTPUT_DIR, "audit.json");
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, "utf-8")) as AuditResult;
}

export function getComponentResult(slug: string): ComponentAuditResult | null {
  const path = join(OUTPUT_DIR, "components", `${slug}.json`);
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, "utf-8")) as ComponentAuditResult;
}

export function getAllComponentResults(): ComponentAuditResult[] {
  const audit = getAuditResult();
  if (!audit) return [];

  return audit.components
    .map((c) => {
      const slug = c.jsonPath.replace("components/", "").replace(".json", "");
      return getComponentResult(slug);
    })
    .filter((c): c is ComponentAuditResult => c !== null);
}
