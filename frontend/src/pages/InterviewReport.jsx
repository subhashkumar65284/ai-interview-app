import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import client from "../api/client.js";
import { ScoreMeter, OverallScoreBadge } from "../components/ScoreRing.jsx";

export default function InterviewReport() {
  const { id } = useParams();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    client
      .get(`/interviews/${id}`)
      .then(({ data }) => setInterview(data.interview))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading || !interview) {
    return <div className="p-8 text-mist font-mono text-sm">loading report…</div>;
  }

  const { report, questions } = interview;

  return (
    <div className="p-6 md:p-8 max-w-3xl">
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="font-mono text-xs text-amber uppercase">{interview.role} · {interview.interviewType}</div>
          <h1 className="font-display text-2xl text-paper mt-1">Interview Report</h1>
        </div>
        <OverallScoreBadge score={report?.overallScore} />
      </div>

      {report?.consolidatedFeedback && (
        <div className="bg-panel border border-panelLine rounded-lg p-5 mb-6">
          <h2 className="font-display text-lg text-paper mb-2">Summary</h2>
          <p className="text-sm text-mist leading-relaxed">{report.consolidatedFeedback}</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div className="bg-panel border border-panelLine rounded-lg p-5">
          <h2 className="font-display text-lg text-signal mb-3">Strengths</h2>
          <ul className="space-y-2 text-sm text-mist list-disc list-inside">
            {(report?.strengths || []).map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
        <div className="bg-panel border border-panelLine rounded-lg p-5">
          <h2 className="font-display text-lg text-alert mb-3">Weaknesses</h2>
          <ul className="space-y-2 text-sm text-mist list-disc list-inside">
            {(report?.weaknesses || []).map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      </div>

      {report?.improvementSuggestions?.length > 0 && (
        <div className="bg-panel border border-panelLine rounded-lg p-5 mb-8">
          <h2 className="font-display text-lg text-paper mb-3">Next steps</h2>
          <ul className="space-y-2 text-sm text-mist list-disc list-inside">
            {report.improvementSuggestions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      <h2 className="font-display text-lg text-paper mb-3">Question-by-question</h2>
      <div className="space-y-3 mb-8">
        {questions.map((q) => (
          <div key={q.order} className="bg-panel border border-panelLine rounded-lg overflow-hidden">
            <button
              onClick={() => setExpanded(expanded === q.order ? null : q.order)}
              className="w-full flex items-center justify-between px-5 py-4 text-left"
            >
              <div className="pr-4">
                <div className="text-[11px] font-mono text-mist uppercase mb-1">
                  Q{q.order} {q.isFollowUp && "· follow-up"} {q.skipped && "· skipped"}
                </div>
                <div className="text-sm text-paper">{q.prompt}</div>
              </div>
              <div className="font-mono text-sm text-amber shrink-0">
                {q.skipped ? "—" : q.evaluation?.overallScore ?? "—"}
              </div>
            </button>

            {expanded === q.order && !q.skipped && q.evaluation && (
              <div className="px-5 pb-5 border-t border-panelLine pt-4 space-y-4">
                <div className="text-sm text-mist">
                  <span className="text-paper">Your answer: </span>
                  {q.answerText}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <ScoreMeter label="Accuracy" score={q.evaluation.technicalAccuracy} />
                  <ScoreMeter label="Completeness" score={q.evaluation.completeness} />
                  <ScoreMeter label="Clarity" score={q.evaluation.clarity} />
                </div>

                <p className="text-sm text-mist leading-relaxed">{q.evaluation.feedback}</p>

                {q.evaluation.missingConcepts?.length > 0 && (
                  <div>
                    <div className="text-xs font-mono text-mist uppercase mb-1.5">Missing concepts</div>
                    <div className="flex flex-wrap gap-2">
                      {q.evaluation.missingConcepts.map((c, i) => (
                        <span
                          key={i}
                          className="text-xs bg-alert/10 text-alert border border-alert/30 rounded-full px-2.5 py-1"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {q.evaluation.idealAnswer && (
                  <div>
                    <div className="text-xs font-mono text-mist uppercase mb-1.5">Ideal answer</div>
                    <p className="text-sm text-paper leading-relaxed bg-ink border border-panelLine rounded-md p-3">
                      {q.evaluation.idealAnswer}
                    </p>
                  </div>
                )}

                {q.evaluation.suggestedImprovedAnswer && (
                  <div>
                    <div className="text-xs font-mono text-mist uppercase mb-1.5">Your answer, improved</div>
                    <p className="text-sm text-paper leading-relaxed bg-ink border border-panelLine rounded-md p-3">
                      {q.evaluation.suggestedImprovedAnswer}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <Link
          to="/interviews/new"
          className="bg-amber text-ink font-semibold text-sm rounded-md px-5 py-2.5 hover:bg-amber/90 transition-colors"
        >
          Practice again
        </Link>
        <Link
          to="/"
          className="border border-panelLine text-mist text-sm rounded-md px-5 py-2.5 hover:text-paper transition-colors"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
