"use client";

import { NumberTicker } from "@/components/ui/number-ticker";

export type DashboardStat = {
  label: string;
  total: number;
  published: number;
};

export function DashboardStats({
  stats,
  resumeRequests,
}: {
  stats: DashboardStat[];
  resumeRequests: number;
}) {
  const totalPublished = stats.reduce((sum, s) => sum + s.published, 0);
  const totalDraft = stats.reduce((sum, s) => sum + (s.total - s.published), 0);

  return (
    <div className="mt-8 space-y-8">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <SummaryCard label="Published" value={totalPublished} />
        <SummaryCard label="Draft" value={totalDraft} />
        <SummaryCard label="Résumé requests" value={resumeRequests} />
      </div>

      <div>
        <p className="eyebrow">By section</p>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="panel p-4">
              <p className="text-muted-foreground text-xs">{stat.label}</p>
              <p className="display mt-1 text-2xl">
                <NumberTicker value={stat.total} />
              </p>
              <p className="mt-1 text-muted-foreground text-xs">
                {stat.published} published
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="panel glow-ring p-5">
      <p className="eyebrow">{label}</p>
      <p className="display mt-2 text-4xl">
        <NumberTicker value={value} />
      </p>
    </div>
  );
}
