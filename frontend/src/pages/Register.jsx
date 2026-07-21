import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create your account.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-ink flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="font-display text-3xl text-paper">Panel</div>
          <div className="font-mono text-[11px] text-amber mt-1">INTERVIEW SIMULATOR</div>
        </div>

        <form onSubmit={handleSubmit} className="bg-panel border border-panelLine rounded-lg p-6 space-y-4">
          <h1 className="font-display text-xl text-paper mb-1">Create your account</h1>

          {error && (
            <div className="text-sm text-alert bg-alert/10 border border-alert/30 rounded-md px-3 py-2">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-mono text-mist mb-1.5">NAME</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-ink border border-panelLine rounded-md px-3 py-2 text-paper text-sm focus:border-amber outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-mist mb-1.5">EMAIL</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-ink border border-panelLine rounded-md px-3 py-2 text-paper text-sm focus:border-amber outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-mist mb-1.5">PASSWORD</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-ink border border-panelLine rounded-md px-3 py-2 text-paper text-sm focus:border-amber outline-none"
            />
            <p className="text-[11px] text-mist mt-1">At least 8 characters.</p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-amber text-ink font-semibold text-sm rounded-md py-2.5 hover:bg-amber/90 transition-colors disabled:opacity-60"
          >
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="text-center text-sm text-mist mt-5">
          Already have an account?{" "}
          <Link to="/login" className="text-amber hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
