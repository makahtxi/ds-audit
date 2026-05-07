#!/usr/bin/env node
import { Command } from "commander";
import { resolve } from "path";
import { runAudit } from "./orchestrator.js";

const program = new Command();

program
  .name("ds-audit")
  .description("Audit a Figma design system file for token conformance")
  .version("0.1.0");

program
  .command("audit <figma-url-or-key>")
  .description("Run conformance checks on a Figma file")
  .option("-o, --output <dir>", "Output directory for JSON results", "./output")
  .option("--max-components <n>", "Max components to audit")
  .option("--token <token>", "Figma personal access token (or set FIGMA_TOKEN env var)")
  .action(async (figmaUrlOrKey: string, opts: { output: string; maxComponents?: string; token?: string }) => {
    const fileKey = extractFileKey(figmaUrlOrKey);
    const outputDir = resolve(opts.output);
    const token = opts.token ?? process.env.FIGMA_TOKEN;

    if (!token) {
      console.error("Error: Figma token required. Pass --token or set FIGMA_TOKEN env var.");
      console.error("Generate one at: https://www.figma.com/developers/api#access-tokens");
      process.exit(1);
    }

    console.log(`\nAuditing Figma file: ${fileKey}`);
    console.log(`Output: ${outputDir}\n`);

    try {
      const result = await runAudit({
        figmaFileKey: fileKey,
        figmaToken: token,
        outputDir,
        maxComponents: opts.maxComponents ? parseInt(opts.maxComponents, 10) : undefined,
      });

      console.log(`\n✓ Audit complete`);
      console.log(`  File:       ${result.meta.figmaFileName}`);
      console.log(`  Score:      ${result.totalScore}/100 (${result.status})`);
      console.log(`  Components: ${result.components.length}`);
      console.log(`\nResults written to ${outputDir}/`);
      console.log(`Run "npm run dev" to view the dashboard.\n`);
    } catch (err) {
      console.error("Audit failed:", err instanceof Error ? err.message : err);
      process.exit(1);
    }
  });

program.parse();

function extractFileKey(input: string): string {
  const match = input.match(/figma\.com\/(?:file|design)\/([a-zA-Z0-9]+)/);
  if (match) return match[1];
  return input;
}
