import React from "react";

function colorFor(score) {
  if (score >= 75) return "#4FB3A9"; // signal
  if (score >= 50) return "#E8A33D"; // amber
  return "#E2685A"; // alert
}

export function ScoreMeter({ label, score }) {
  const value = typeof score === "number" ? score : 0;
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-mono uppercase tracking-wide text-mist">{label}</span>
        <span className="text-xs font-mono text-paper">{typeof score === "number" ? score : "—"}</span>
      </div>
      <div className="meter-track h-2">
        <div className="meter-fill" style={{ width: `${value}%`, backgroundColor: colorFor(value) }} />
      </div>
    </div>
  );
}

export function OverallScoreBadge({ score, size = "lg" }) {
  const value = typeof score === "number" ? score : 0;
  const dims = size === "lg" ? "w-24 h-24 text-2xl" : "w-14 h-14 text-base";

  return (
    <div
      className={`${dims} rounded-full border-4 flex items-center justify-center font-display font-semibold`}
      style={{ borderColor: colorFor(value), color: colorFor(value) }}
    >
      {typeof score === "number" ? score : "—"}
    </div>
  );
}
