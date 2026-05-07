import { notFound } from "next/navigation";
import Link from "next/link";
import { getComponentResult } from "@/lib/data";
import { ScoreRing } from "@/components/ScoreRing";
import { ScoreBadge } from "@/components/ScoreBadge";

export const dynamic = "force-dynamic";

const CHECK_LABELS: Record<string, string> = {
  "hardcoded-colors": "No hard-coded colors",
  "hardcoded-spacing": "No hard-coded spacing",
  "hardcoded-text-styles": "No hard-coded text styles",
  "no-primitive-tokens": "No primitive tokens",
  "state-variables": "State variables present",
};

const CHECK_DESCRIPTIONS: Record<string, string> = {
  "hardcoded-colors": "All fills and strokes must use bound color variables or styles.",
  "hardcoded-spacing": "All auto-layout padding and gap values must use bound variables.",
  "hardcoded-text-styles": "All text nodes must use bound text styles or typography variables.",
  "no-primitive-tokens": "Bound tokens must use semantic naming (e.g. color/primary, not red).",
  "state-variables": "The component set must include Default, Hover, Selected, Disabled, and Focused variants.",
};

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function ComponentPage({ params }: PageProps) {
  const { name } = await params;
  const component = getComponentResult(name);

  if (!component) notFound();

  const checkEntries = Object.entries(component.checks);

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500">
        <Link href="/" className="hover:text-gray-800 transition-colors">
          Overview
        </Link>
        <span className="mx-2">/</span>
        <span className="text-gray-800 font-medium">{component.componentName}</span>
      </nav>

      {/* Score header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 flex items-center gap-6">
        <ScoreRing score={component.score} size={96} />
        <div>
          <h1 className="text-xl font-bold">{component.componentName}</h1>
          <div className="mt-1">
            <ScoreBadge status={component.status} />
          </div>
        </div>
      </div>

      {/* Checks */}
      <div className="space-y-4">
        {checkEntries.map(([id, result]) => (
          <div key={id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            {/* Check header */}
            <div className="flex items-start justify-between px-5 py-4 border-b border-gray-100">
              <div>
                <p className="font-medium">{CHECK_LABELS[id] ?? id}</p>
                <p className="text-xs text-gray-500 mt-0.5">{CHECK_DESCRIPTIONS[id]}</p>
              </div>
              <div className="flex items-center gap-2 ml-4 shrink-0">
                <ScoreBadge status={result.status} />
                <span className="text-base font-bold tabular-nums">{result.score}</span>
              </div>
            </div>

            {/* Violations table */}
            {result.violations.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                    <tr>
                      <th className="text-left px-5 py-2 font-medium">Node path</th>
                      <th className="text-left px-5 py-2 font-medium">Property</th>
                      <th className="text-left px-5 py-2 font-medium">Issue</th>
                      <th className="text-left px-5 py-2 font-medium">Expected</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {result.violations.map((v, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="px-5 py-2.5 font-mono text-xs text-gray-600 max-w-xs truncate">
                          {v.nodePath}
                        </td>
                        <td className="px-5 py-2.5 font-mono text-xs text-blue-700">
                          {v.property}
                        </td>
                        <td className="px-5 py-2.5 text-red-700">
                          {v.issue}
                          {v.rawValue && (
                            <code className="ml-1.5 bg-red-50 px-1 rounded text-xs">
                              {v.rawValue}
                            </code>
                          )}
                        </td>
                        <td className="px-5 py-2.5 text-gray-500 text-xs">
                          {v.expected ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="px-5 py-3 text-sm text-green-700 bg-green-50">
                All checks passed — no violations found.
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
