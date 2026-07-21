import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import client from "../api/client.js";
import Timer from "../components/Timer.jsx";

export default function InterviewSession() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadInterview = useCallback(async () => {
    const { data } = await client.get(`/interviews/${id}`);
    setInterview(data.interview);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    loadInterview();
  }, [loadInterview]);

  if (loading || !interview) {
    return <div className="p-8 text-mist font-mono text-sm">loading session…</div>;
  }

  const current = interview.questions.find((q) => q.order === interview.currentQuestionOrder);
  const totalAnswered = interview.questions.filter((q) => q.answeredAt).length;

  async function handleAnswer(skipped) {
    setError("");
    setSubmitting(true);
    try {
      const { data } = await client.post(`/interviews/${id}/questions/${current.order}/answer`, {
        answerText: skipped ? "" : answer,
        skipped,
      });
      setInterview(data.interview);
      setAnswer("");

      const stillHasNext = data.interview.questions.some((q) => q.order === data.interview.currentQuestionOrder);
      if (!stillHasNext) {
        await client.post(`/interviews/${id}/complete`);
        navigate(`/interviews/${id}/report`);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit that answer. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!current) {
    return (
      <div className="p-8">
        <p className="text-mist text-sm">Wrapping up your session…</p>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="font-mono text-xs text-amber uppercase">{interview.role} · {interview.interviewType}</div>
          <div className="text-xs text-mist mt-1">
            Question {current.order} of {interview.questionCount} · {totalAnswered} answered
          </div>
        </div>
        <Timer
          seconds={current.timeLimitSeconds}
          resetKey={current.order}
          onExpire={() => handleAnswer(false)}
        />
      </div>

      <div className="w-full meter-track h-1 mb-6">
        <div
          className="meter-fill"
          style={{
            width: `${(totalAnswered / interview.questionCount) * 100}%`,
            backgroundColor: "#4FB3A9",
          }}
        />
      </div>

      <div className="bg-panel border border-panelLine rounded-lg p-6">
        {current.isFollowUp && (
          <div className="text-[11px] font-mono text-signal uppercase mb-2">Follow-up</div>
        )}
        {current.topic && (
          <div className="text-[11px] font-mono text-mist uppercase mb-2">{current.topic}</div>
        )}
        <p className="font-display text-lg text-paper leading-relaxed mb-6">{current.prompt}</p>

        {error && (
          <div className="text-sm text-alert bg-alert/10 border border-alert/30 rounded-md px-3 py-2 mb-4">
            {error}
          </div>
        )}

        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          rows={8}
          placeholder="Type your answer…"
          className="w-full bg-ink border border-panelLine rounded-md px-3 py-3 text-paper text-sm focus:border-amber outline-none resize-none"
        />

        <div className="flex items-center justify-between mt-4">
          <button
            onClick={() => handleAnswer(true)}
            disabled={submitting}
            className="text-xs font-mono text-mist hover:text-alert transition-colors disabled:opacity-60"
          >
            SKIP QUESTION
          </button>
          <button
            onClick={() => handleAnswer(false)}
            disabled={submitting || !answer.trim()}
            className="bg-amber text-ink font-semibold text-sm rounded-md px-5 py-2.5 hover:bg-amber/90 transition-colors disabled:opacity-40"
          >
            {submitting ? "Evaluating…" : "Submit answer"}
          </button>
        </div>
      </div>
    </div>
  );
}
