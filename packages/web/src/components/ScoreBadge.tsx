import type { CheckStatus } from "@ds-audit/core";

const styles: Record<CheckStatus, string> = {
  pass: "bg-green-100 text-green-800",
  partial: "bg-yellow-100 text-yellow-800",
  fail: "bg-red-100 text-red-800",
};

export function ScoreBadge({ status }: { status: CheckStatus }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${styles[status]}`}>
      {status}
    </span>
  );
}
