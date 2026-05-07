import Link from "next/link";
import { getAuditResult } from "@/lib/data";
import { ScoreRing } from "@/components/ScoreRing";
import { ScoreBadge } from "@/components/ScoreBadge";

export const dynamic = "force-dynamic";

const CHECK_LABELS: Record<string, string> = {
  "hardcoded-colors": "Colors",
  "hardcoded-spacing": "Spacing",
  "hardcoded-text-styles": "Text Styles",
  "no-primitive-tokens": "Primitive Tokens",
  "state-variables": "States",
};

export default function HomePage() {
  const audit = getAuditResult();

  if (!audit) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
        <p className="text-gray-500 text-lg">No audit results found.</p>
        <p className="text-gray-400 text-sm">
          Run <code className="bg-gray-100 px-1.5 py-0.5 rounded font-mono">npm run audit -- audit &lt;figma-url&gt;</code> to generate results.
        </p>
      </div>
    );
  }

  const passCounts = audit.meta.checksRun.map((id) => {
    const passing = audit.components.filter(
      (c) => {
        // We don't have per-check data here — just show component counts
        return c.status === "pass";
      }
    ).length;
    return { id, passing };
  });

  const passCount = audit.components.filter((c) => c.status === "pass").length;
  const partialCount = audit.components.filter((c) => c.status === "partial").length;
  const failCount = audit.components.filter((c) => c.status === "fail").length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">{audit.meta.figmaFileName}</h1>
        <p className="text-gray-500 text-sm mt-1">
          Audited {new Date(audit.meta.auditedAt).toLocaleString()} ·{" "}
          {audit.components.length} components
        </p>
      </div>

      {/* Total score */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 flex items-center gap-8">
        <ScoreRing score={audit.totalScore} size={128} />
        <div>
          <p className="text-sm text-gray-500 mb-1">Overall conformance score</p>
          <ScoreBadge status={audit.status} />
          <div className="flex gap-4 mt-3 text-sm">
            <span className="text-green-700">{passCount} passing</span>
            <span className="text-yellow-700">{partialCount} partial</span>
            <span className="text-red-700">{failCount} failing</span>
          </div>
        </div>
      </div>

      {/* Checks legend */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Checks run
        </h2>
        <div className="flex flex-wrap gap-2">
          {audit.meta.checksRun.map((id) => (
            <span
              key={id}
              className="bg-gray-100 text-gray-700 text-xs px-2.5 py-1 rounded-full"
            >
              {CHECK_LABELS[id] ?? id}
            </span>
          ))}
        </div>
      </div>

      {/* Component grid */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Components
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {audit.components
            .sort((a, b) => a.score - b.score)
            .map((c) => {
              const slug = c.jsonPath.replace("components/", "").replace(".json", "");
              return (
                <Link
                  key={c.name}
                  href={`/components/${slug}`}
                  className="bg-white rounded-lg border border-gray-200 p-4 hover:border-gray-400 hover:shadow-sm transition-all flex items-center justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-medium truncate">{c.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {c.passedChecks}/{c.totalChecks} checks passed
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-3 shrink-0">
                    <ScoreBadge status={c.status} />
                    <span className="text-lg font-bold tabular-nums">{c.score}</span>
                  </div>
                </Link>
              );
            })}
        </div>
      </div>
    </div>
  );
}
