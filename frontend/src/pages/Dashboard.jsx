import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import client from "../api/client.js";
import { ScoreMeter } from "../components/ScoreRing.jsx";

function StatCard({ label, value, suffix = "" }) {
  return (
    <div className="bg-panel border border-panelLine rounded-lg p-5">
      <div className="text-xs font-mono uppercase tracking-wide text-mist mb-2">{label}</div>
      <div className="font-display text-3xl text-paper">
        {value === null || value === undefined ? "—" : value}
        {value !== null && value !== undefined ? suffix : ""}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client
      .get("/dashboard")
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-8 text-mist font-mono text-sm">loading dashboard…</div>;
  }

  const chartData = (data.progressOverview || [])
    .filter((p) => p.overallScore !== null)
    .map((p, idx) => ({
      name: `#${idx + 1}`,
      score: p.overallScore,
    }));

  return (
    <div className="p-6 md:p-8 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl text-paper">Dashboard</h1>
          <p className="text-sm text-mist mt-1">Your interview practice, at a glance.</p>
        </div>
        <Link
          to="/interviews/new"
          className="bg-amber text-ink font-semibold text-sm rounded-md px-4 py-2.5 hover:bg-amber/90 transition-colors"
        >
          New session
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Interviews" value={data.totalInterviews} />
        <StatCard label="Average Score" value={data.averageScore} suffix="/100" />
        <StatCard label="Best Score" value={data.bestScore} suffix="/100" />
        <StatCard label="Sessions Tracked" value={data.progressOverview?.length ?? 0} />
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-panel border border-panelLine rounded-lg p-5">
          <h2 className="font-display text-lg text-paper mb-4">Progress over time</h2>
          {chartData.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData}>
                <CartesianGrid stroke="#2A2E37" vertical={false} />
                <XAxis dataKey="name" stroke="#83879A" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} stroke="#83879A" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "#1D2027", border: "1px solid #2A2E37" }} />
                <Line type="monotone" dataKey="score" stroke="#E8A33D" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-mist">Complete an interview to start tracking progress.</p>
          )}
        </div>

        <div className="bg-panel border border-panelLine rounded-lg p-5">
          <h2 className="font-display text-lg text-paper mb-4">Recent sessions</h2>
          {data.recentInterviews?.length ? (
            <ul className="space-y-3">
              {data.recentInterviews.map((i) => (
                <li key={i.id}>
                  <Link
                    to={`/interviews/${i.id}/report`}
                    className="flex items-center justify-between text-sm hover:bg-ink/50 -mx-2 px-2 py-2 rounded-md transition-colors"
                  >
                    <div>
                      <div className="text-paper">{i.role}</div>
                      <div className="text-xs text-mist capitalize">{i.interviewType}</div>
                    </div>
                    <div className="font-mono text-amber">{i.overallScore ?? "—"}</div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-mist">No sessions yet.</p>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mt-6">
        <div className="bg-panel border border-panelLine rounded-lg p-5">
          <h2 className="font-display text-lg text-paper mb-4">Strong topics</h2>
          {data.strongTopics?.length ? (
            <div className="space-y-4">
              {data.strongTopics.map((t) => (
                <ScoreMeter key={t.topic} label={t.topic} score={t.averageScore} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-mist">Not enough data yet.</p>
          )}
        </div>

        <div className="bg-panel border border-panelLine rounded-lg p-5">
          <h2 className="font-display text-lg text-paper mb-4">Weak topics</h2>
          {data.weakTopics?.length ? (
            <div className="space-y-4">
              {data.weakTopics.map((t) => (
                <ScoreMeter key={t.topic} label={t.topic} score={t.averageScore} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-mist">No weak areas detected yet — keep practicing.</p>
          )}
        </div>
      </div>
    </div>
  );
}
