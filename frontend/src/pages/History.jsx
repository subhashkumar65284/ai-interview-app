import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client.js";

export default function History() {
  const [interviews, setInterviews] = useState([]);
  const [typeFilter, setTypeFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = typeFilter ? { type: typeFilter } : {};
    client
      .get("/interviews", { params })
      .then(({ data }) => setInterviews(data.interviews))
      .finally(() => setLoading(false));
  }, [typeFilter]);

  return (
    <div className="p-6 md:p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl text-paper">History</h1>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-panel border border-panelLine rounded-md px-3 py-2 text-sm text-paper capitalize"
        >
          <option value="">All types</option>
          <option value="technical">Technical</option>
          <option value="behavioral">Behavioral</option>
          <option value="resume">Resume</option>
        </select>
      </div>

      {loading ? (
        <p className="text-mist font-mono text-sm">loading…</p>
      ) : interviews.length === 0 ? (
        <p className="text-mist text-sm">No sessions found.</p>
      ) : (
        <div className="bg-panel border border-panelLine rounded-lg divide-y divide-panelLine">
          {interviews.map((i) => (
            <Link
              key={i._id}
              to={i.status === "completed" ? `/interviews/${i._id}/report` : `/interviews/${i._id}`}
              className="flex items-center justify-between px-5 py-4 hover:bg-ink/40 transition-colors"
            >
              <div>
                <div className="text-sm text-paper">{i.role}</div>
                <div className="text-xs text-mist capitalize mt-0.5">
                  {i.interviewType} · {i.difficulty} · {i.status.replace("_", " ")}
                </div>
              </div>
              <div className="font-mono text-sm text-amber">
                {i.report?.overallScore ?? "—"}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
