import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import client from "../api/client.js";

const TYPES = ["technical", "behavioral"];
const LEVELS = ["entry", "mid", "senior"];
const DIFFICULTIES = ["easy", "medium", "hard"];

export default function InterviewSetup() {
  const navigate = useNavigate();
  const [role, setRole] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("entry");
  const [interviewType, setInterviewType] = useState("technical");
  const [topicsInput, setTopicsInput] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [questionCount, setQuestionCount] = useState(5);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) { 
    e.preventDefault();
    setError("");

    setSubmitting(true);
    try {
      const topics = topicsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const { data } = await client.post("/interviews", {
        role,
        experienceLevel,
        interviewType,
        topics,
        difficulty,
        questionCount: Number(questionCount),
      });

      navigate(`/interviews/${data.interview._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not start the interview. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="p-6 md:p-8 max-w-2xl">
      <h1 className="font-display text-2xl text-paper mb-1">New session</h1>
      <p className="text-sm text-mist mb-8">Configure the interview and the AI will generate questions on the fly.</p>

      <form onSubmit={handleSubmit} className="bg-panel border border-panelLine rounded-lg p-6 space-y-5">
        {error && (
          <div className="text-sm text-alert bg-alert/10 border border-alert/30 rounded-md px-3 py-2">{error}</div>
        )}

        <div>
          <label className="block text-xs font-mono text-mist mb-1.5">TARGET ROLE</label>
          <input
            required
            placeholder="e.g. Frontend Engineer, Backend Engineer, Data Analyst"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full bg-ink border border-panelLine rounded-md px-3 py-2 text-paper text-sm focus:border-amber outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono text-mist mb-1.5">EXPERIENCE LEVEL</label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full bg-ink border border-panelLine rounded-md px-3 py-2 text-paper text-sm focus:border-amber outline-none capitalize"
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono text-mist mb-1.5">DIFFICULTY</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full bg-ink border border-panelLine rounded-md px-3 py-2 text-paper text-sm focus:border-amber outline-none capitalize"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-mist mb-1.5">INTERVIEW TYPE</label>
          <div className="grid grid-cols-2 gap-2">
            {TYPES.map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => setInterviewType(t)}
                className={`text-xs font-mono capitalize rounded-md py-2 border transition-colors ${
                  interviewType === t
                    ? "bg-amber/15 border-amber text-amber"
                    : "border-panelLine text-mist hover:text-paper"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono text-mist mb-1.5">TOPICS / TECHNOLOGIES</label>
          <input
            placeholder="e.g. React, System Design, SQL (comma-separated)"
            value={topicsInput}
            onChange={(e) => setTopicsInput(e.target.value)}
            className="w-full bg-ink border border-panelLine rounded-md px-3 py-2 text-paper text-sm focus:border-amber outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-mist mb-1.5">
            QUESTION COUNT — {questionCount}
          </label>
          <input
            type="range"
            min={3}
            max={12}
            value={questionCount}
            onChange={(e) => setQuestionCount(e.target.value)}
            className="w-full accent-amber"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-amber text-ink font-semibold text-sm rounded-md py-2.5 hover:bg-amber/90 transition-colors disabled:opacity-60"
        >
          {submitting ? "Generating questions…" : "Start interview"}
        </button>
      </form>
    </div>
  );
}